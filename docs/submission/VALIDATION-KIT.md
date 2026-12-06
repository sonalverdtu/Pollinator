# Validation sprint: 10 days to real evidence

The weakest part of the submission is field evidence: no interviews, no survey results, no real batch. The software is already ahead of it. This sprint turns "we will interview" into numbers you can quote. It needs phones and time, not money or travel.

Numbers, roles and the plan live in the [fact sheet](FACT-SHEET.md). Results go into [validation-log.csv](validation-log.csv). The summary script turns them into quotable lines.

## Targets

| Evidence | Target | Owner | Done when |
|---|---|---|---|
| Beekeeper phone interviews (Bhadra and nearby) | 8–12 | Sonal (contacts), Ishita (notes) | Rows in `validation-log.csv`, each with consent |
| Lab and packer conversations | 1 lab, 1 packer or trader | Sonal | Rows with role `lab` / `packer` |
| Buyer survey (Google Form) | 50+ responses | Ishita, everyone shares | CSV export saved privately |
| Beekeepers try the bot during the call | 3+ | Shivendra | `tried_bot` filled in; what happened, in their words |
| One real batch | 1 kg from an interviewed beekeeper, one lab test | Sonal, Sarvesh | Real report uploaded; batch shows MATCH on the buyer page |
| Faculty mentor | 1 confirmed | Team lead | Name and department in the deck |
| Sensor hive | Physically built, or the claim corrected | Sarvesh | Photo and 48 h of readings, or the wording changed to "firmware written" |

## Day by day

- **Day 1:**
  - Make the buyer form: open [CONSUMER-SURVEY-FORM.gs](CONSUMER-SURVEY-FORM.gs) in Apps Script and run it. Share the link in class, family and hostel groups.
  - List 15 beekeeper contacts through the team lead's relatives in Bhadra, the local KVK or an FPO.
  - Email three DTU faculty members (food technology, biotechnology, or the electronics lab) asking one of them to mentor.
- **Days 2–6:**
  - Call 2–3 beekeepers a day, using the Hindi [phone interview guide](PHONE-INTERVIEW.html). Ask before recording anything.
  - Code people as B1, B2…, keep phone numbers out of shared files, and fill one row per call.
  - Near the end of each call, if they're willing, ask them to send a Hindi voice note to the bot.
- **Days 3–7:**
  - Call one NABL or FSSAI lab, or a university food-technology lab, about the price of a basic purity test.
  - Buy about 1 kg from one interviewed beekeeper and send a sample.
- **Day 8:**
  - When the report arrives, run the real batch through the app: harvest → lab upload → pack → print a label → scan.
  - Photograph the jar with its label.
- **Days 9–10:** run the summary and update the deck, forms and video:
  ```powershell
  node scripts/summarize-validation.cjs docs/submission/validation-log.csv <survey-export.csv>
  ```

## Where the results go

| Result | Deck slide | Form field | Video scene |
|---|---|---|---|
| Interview count, dates, places, trader vs shop price | 4 (Evidence) | Screen-1 field 2 and 5 | Scene 2 |
| Quotes and what changed in the product | 13 (User interaction) | Screen-1 field 5 | Scene 2 |
| Survey: trust, would scan, would pay more | 4 and 11 | Screen-1 field 4 | Scene 2 |
| Real batch with MATCH | 12 (Development) | Screen-2 field 2 | Scene 6 and 7 |
| Mentor | 15 and 16 | Screen-1 field 11 | Scene 12 |

## Rules that keep it credible

- Report every number you collect, including the ones that don't help. A beekeeper who says "I would not use this" is useful evidence.
- Always give the sample size and dates. Eight interviews describe eight people, not Indian beekeeping.
- Never invent a row, round a count up, or present a plan as a result. Judges at Validation will ask follow-up questions.
- Keep consent notes. Blur faces and numbers in any screenshot you share.
