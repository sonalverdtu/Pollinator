# Pollinator fact sheet (single source of truth)

Every slide, form, video line and README copies its numbers from here. If a number changes, change it here first, then everywhere else. Updated 6 Dec 2026.

## What the project is

- **Name:** Pollinator (Honey Chain), Team Forager, Delhi Technological University. SEVA First Innovation Challenge 2026, Category II, REG-001-OP-298.
- **One line:** proof of origin and hive health for every jar of honey, for beekeepers who only use WhatsApp.
- **Not claimed:** blockchain proves what is inside a jar. It proves which enrolled lab vouched for which batch, and that no more jars were packed than the batch weighed.

## Code lines (say which one you mean)

| | Live demo (`main`) | Current build (`codex/phased-integration`) |
|---|---|---|
| Registry | v1, on Polygon Amoy | v2 with fee-paying relayer, local chain only |
| Automated checks | 96 (33 unit, 23 contract, 40 end-to-end) | 76 app, 32 contract, 10 chain integration, 12 WhatsApp, 9 telemetry |
| Farmer approval | dashboard | WhatsApp tap, no wallet (since 6 Dec, local chain) |

Until v2 is on Amoy and the live server, say: "The live demo runs v1 on Polygon's test network; v2 runs end to end on a local test chain."

## Status, honestly

| Part | Status |
|---|---|
| Harvest → lab → custody → pack once → per-jar QR → scan → recall | Working end to end |
| WhatsApp bot, text and Hindi voice notes | Working with a real phone (30 Oct 2026, Meta test number) |
| Farmer approves a harvest in WhatsApp with one tap, no wallet | Working on the local chain (6 Dec 2026, `scripts/verify-managed-approval.cjs`) |
| Varroa photo screening (YOLO11 on AWS Lambda) | Answers in ≈ 4.6 s warm, ≈ 16 s cold. **Accuracy not measured.** |
| Hive health score | Rules only: temperature, humidity, and a sudden weight drop of ≥ 1 kg within 2 h (possible swarm) |
| ESP32 sensor hive | Firmware written and compiles. **Physical node: confirm before claiming "built".** |
| Field interviews, buyer survey, lab partner, real batch | **Not done yet** |
| Faculty mentor | **Not confirmed yet** |

## Numbers

| Item | Value | Source |
|---|---|---|
| CSE honey test, 2020 | 5 of 22 samples from 13 brands passed every test | CSE, Dec 2020 |
| EU border checks | 147 of 320 samples (46 %) suspected of sugar adulteration | European Commission, "From the Hives", 2023 |
| Registered beekeepers | 14,859 on Madhukranti | PIB, Nov 2025 |
| India honey production | ≈ 1.4 lakh tonnes (2024) | PIB, Nov 2025 |
| Gas, full batch via relayer | 1,079,081 gas ≈ ₹2.7 per batch ≈ ₹0.05 per jar (281 gwei, ₹8.84 per POL, 29 Oct 2026); ≈ ₹13 at 5× gas | Measured, Hardhat |
| Packing limit example | 25 kg: 50 × 500 g accepted, 51 × 500 g rejected | Contract test |
| Health score example | 40 °C, 75 % → 41/100 INSPECT | Formula |
| Copied-label rule | > 100 km apart at > 850 km/h, or 25+ scans of one jar | Code |
| Gemini timings | 1.4 s understand Hindi, 3.6 s translate, 5.2 s advice | Measured 29 Oct |
| Sensor hive, per apiary | **₹2,400–3,900** (itemised ₹2,355–3,880, online prices, quotes pending) | BOM workbook |
| Pilot running cost | **₹2,500–3,500 a month** (10 beekeepers, ≈ 3,000 messages) | BOM workbook |
| 75-day pilot budget | **₹17,900–36,600** plus lab tests (quotes pending) | BOM workbook |
| Beekeeper's cost | ₹0 (their own WhatsApp phone) | — |
| WhatsApp price | ₹0.115 per service or utility message (India) | Meta rate card, checked 30 Oct |
| Gemini 3.1 Flash-Lite | $0.25 / 1M input tokens, $1.50 / 1M output | ai.google.dev, checked 30 Oct |

Retire these older figures wherever they appear: "₹2,500–3,500 per hive", "server ≈ ₹1,500 a month", "pilot ≈ ₹21,500", "71 app tests" (now 76).

## 75-day plan (one version)

| Days | Work | Done when |
|---|---|---|
| 1–10 | Bhadra interviews (beekeepers, one lab, one packer), buyer survey, v2 on Amoy, stable server | One real harvest on Amoy |
| 11–25 | One lab and one processor; 2 real batches to jar QR; WhatsApp approval in the field | 2 batches show MATCH |
| 26–40 | Sensor hive on a live hive; calibrate; measure power; Varroa on 100+ local photos | 48 h of real readings; precision and recall published |
| 41–55 | Pilot with 5–10 beekeepers | 2 weeks of pilot logs |
| 56–65 | Fix pilot issues; buyer test with 30+ buyers; security, privacy, accessibility review | No open critical issues |
| 66–75 | Compare with baseline; final demo, report, video | Results against every target |

## Why a blockchain, not a database

A lab, a processor, a packer and a buyer are different organisations. With one shared database, whoever runs it can quietly edit a lab result or add jars. The registry lets each party check the others' signed records without trusting the operator. If only one organisation were involved, a signed database would be simpler, and the pilot will test whether the extra parties value this.

## Who pays after the pilot

Proposed, to be tested in interviews: the FPO or packer pays about ₹1–2 per jar label, which covers hosting, messages and gas (≈ ₹0.05 per jar). Beekeepers pay nothing.
