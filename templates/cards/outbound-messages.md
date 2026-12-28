---
name: outbound-messages
title: Outbound messages
involvement: teach-me
owns:
  - '<email, SMS, push and webhook sending code; the job that sends in bulk>'
watch:
  - 'sendMail\(|sendEmail\(|emails\.send\(|sendSms\(|sendSMS\('
  - 'sendPush\w*\(|sendEachForMulticast\(|sendToTopic\('
---

# Outbound messages

**Involvement:** Teach me. A message that has reached a person can't be taken back.
**The question:** who gets this, how many times, and can it be stopped once it starts?

## Invariants (always true)
- Nothing reaches a real person from a test, a preview or a development environment: the sender
  there is a fake or the provider's test mode.
- A message is sent once. A retry or a job that runs again doesn't send it again: the send is
  recorded with a key, and the key is checked first.
- A send to many people goes through a queue that can be stopped part-way, and says how many it
  will reach before it starts.
- The list of recipients comes from one query the owner can read, and leaves out anyone who has
  opted out.

## Tripwires (changes that pull you in, even from a trusted area)
- <adapt to the project>

## How it breaks
- <the project's own incidents>

## Checks
- **Programs:** <a guard test that the test and development settings can't hold a live sender key;
  a test that a second run of the same job sends nothing>
- **Reviewer:** who gets this, how many times, and can it be stopped once it starts?

## Briefing
<what the owner gets>
