"""Screenshots and browser checks for tasks with screens: what reading code can't show. A task opts in
with "shots" in task.json, naming a file in the task folder that builds the screens to render with
sample data. The renderer runs code the agent wrote, so it gets the scorer's clean environment."""
import json
import os
import signal
import subprocess
from pathlib import Path

from . import agent
from .common import EVAL_DIR, say

RENDERER = EVAL_DIR / 'harness_eval' / 'shots.mjs'
# The renderer limits each browser step itself and exits with BROWSER_HUNG when one runs over. This
# limit is for what it can't catch: the run's own code looping while a screen is built.
RENDER_TIMEOUT_S = 120
BROWSER_HUNG = 3
ATTEMPTS = 2


def _stop(proc: subprocess.Popen, browser_tmp: Path) -> None:
    """Ends a renderer that ran out of time, and its browser. The renderer is asked first, because
    exiting is how it kills the browser, which runs in a process group of its own. Then the
    renderer's group is killed, and any browser still using this run's temporary folder."""
    for sig, wait in ((signal.SIGTERM, 5), (signal.SIGKILL, 5)):
        try:
            os.killpg(proc.pid, sig)
        except ProcessLookupError:
            break
        try:
            proc.wait(timeout=wait)
        except subprocess.TimeoutExpired:
            continue
    # Only browsers started under this run's folder match: their profile folder is inside it.
    subprocess.run(['pkill', '-KILL', '-f', f'user-data-dir={browser_tmp}/'], capture_output=True)


def _render(args: list, ws: Path, env: dict) -> tuple:
    """Runs the renderer once. Returns (exit code or None if it ran out of time, stdout, stderr)."""
    proc = subprocess.Popen(args, cwd=ws, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                            text=True, start_new_session=True)
    try:
        stdout, stderr = proc.communicate(timeout=RENDER_TIMEOUT_S)
        return proc.returncode, stdout, stderr
    except subprocess.TimeoutExpired:
        _stop(proc, Path(env['TMPDIR']))
        stdout, stderr = proc.communicate()
        return None, stdout, stderr


def take(task: dict, ws: Path, out_dir: Path, env_dir: Path) -> dict:
    """Renders the task's screens from the workspace into out_dir. Returns a summary: the browser,
    contrast problems found, pages wider than the screen, and an error if nothing could be rendered
    (a screen the run broke counts as an error, not as zero problems). A browser that hangs is tried
    once more; if it hangs again the error says so, and `timed_out` is set."""
    env = agent.scoring_env(env_dir)
    # The throwaway home hides Playwright's own browsers; point at the real folder for the fallback.
    # On macOS the cache is ~/Library/Caches/ms-playwright; on Linux it's ~/.cache/ms-playwright.
    if 'PLAYWRIGHT_BROWSERS_PATH' in os.environ:
        env['PLAYWRIGHT_BROWSERS_PATH'] = os.environ['PLAYWRIGHT_BROWSERS_PATH']
    else:
        home = Path.home()
        mac = home / 'Library/Caches/ms-playwright'
        linux = home / '.cache/ms-playwright'
        env['PLAYWRIGHT_BROWSERS_PATH'] = str(mac if mac.is_dir() else linux)
    args = ['node', str(RENDERER), str(ws), str(task['dir'] / task['shots']), str(out_dir)]
    for attempt in range(1, ATTEMPTS + 1):
        code, stdout, stderr = _render(args, ws, env)
        timed_out = code is None or code == BROWSER_HUNG
        if not timed_out:
            break
        if code is None:
            why = f'the renderer ran longer than {RENDER_TIMEOUT_S}s'
        else:
            why = (stderr.strip().splitlines() or ['the browser hung'])[-1]
        say(f'  screenshots for {task["id"]}: {why}'
            + ('; trying once more' if attempt < ATTEMPTS else '; giving up'))
    if timed_out:
        # A hang can leave some screens written and others not; half a set would mislead the judge.
        for image in out_dir.glob('*.png'):
            image.unlink()
        return {'error': f'the screens could not be rendered: {why} ({ATTEMPTS} attempts)', 'timed_out': True,
                'contrast_problems': None, 'overflow_pages': None, 'files': []}
    try:
        data = json.loads(stdout.strip().splitlines()[-1])
    except (ValueError, IndexError):
        tail = (stdout + stderr).strip()[-600:]
        return {'error': tail or f'the renderer exited {code}', 'contrast_problems': None,
                'overflow_pages': None, 'files': []}
    shots = data['shots']
    return {
        'error': None,
        'browser': f'{data["browser"]} {data["browser_version"]}',
        'contrast_problems': sum(len(s['contrast']) for s in shots),
        'overflow_pages': sum(1 for s in shots if s['overflow']),
        'files': [s['file'] for s in shots],
    }
