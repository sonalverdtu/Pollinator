# Screen-2 form: text to paste (Team Forager, Category II, REG-001-OP)

Screen 2 asks for proof of engineering progress: how the system works, what has been measured, what it costs, and what is still missing. Each box below is ready to paste. **Replace every `[BRACKET]`**, and keep the wording about what is simulated, local or not yet done: judges reward honest status, and the video shows the same things.

The portal's field names may differ slightly from the headings here; match them by meaning. The video link goes in its own "Video Pitch URL" field (see `VIDEO-SCRIPT.md`).

Every number was measured on 29 Oct 2026 unless it is marked as an estimate or assumption. How each one was obtained is listed under [Where the numbers come from](#where-the-numbers-come-from).

---

## 1. Explanation of the proposed solution (technical breakdown and operating principles)

```text
Honey Chain has five parts that share one PostgreSQL database and one smart-contract registry.

1. WhatsApp intake. Meta's WhatsApp Cloud API sends each message to our Next.js webhook, which checks Meta's signature and saves the message before anything else, so nothing is lost if the server restarts. A background worker picks up each saved message and processes it. Gemini turns a typed message or voice note in Hindi, Bengali, Marathi, Tamil, Telugu or English into an intent (log harvest, price, advice, hive status, Varroa check). Three Gemini models are tried in order of measured speed (8 s each, 20 s in total); if all fail, the bot falls back to keyword matching, so it still answers.

2. Provenance registry. A Solidity contract (HoneyChain v2, built on OpenZeppelin AccessControl) holds each batch as a state machine: Harvested → Processed → LabVerified → Packaged → InDistribution → AtRetail → Sold, or Recalled. The contract itself enforces four rules:
• only the current custodian can hand a batch over or act on it;
• only an enrolled lab, and never the batch's own beekeeper, can mark it LAB_VERIFIED, by recording the SHA-256 hash of its report;
• a batch can be packed once, and jar count × jar weight must not exceed the harvested weight;
• the admin can recall a batch, even while the contract is paused.
Each action is signed (EIP-712) by the acting person's enrolled account. A relayer submits it through an ERC-2771 forwarder and pays the gas, so nobody needs to buy crypto tokens.

3. Evidence. Lab reports and batch details are stored on IPFS, and only their hashes go on-chain. When a buyer opens a jar's page, the server fetches the file again, recomputes its SHA-256 and shows MATCH, MISMATCH or UNAVAILABLE. A mismatch is never shown as verified.

4. Jar QR codes and copied-label checks. Each jar gets its own signed (HMAC-SHA256) QR token. The public page shows origin, lab report, every handover and recall status. Every scan is logged. If one jar's code is scanned 25 or more times, or twice from places more than 100 km apart faster than 850 km/h (or within 15 minutes), an alert goes to the admin dashboard.

5. Hive health.
• Varroa: the beekeeper sends a frame photo (JPG, PNG or WebP, up to 4 MB). A YOLO11 model on AWS Lambda detects bees and mites. Only detections with confidence ≥ 0.6 count, and the reply is one of three: possible mites (inspect), no visible mites in this photo, or photo not clear enough.
• Sensors (phase 2): an ESP32 reads temperature, humidity and hive weight every 5 minutes, signs each reading (HMAC-SHA256, per-device key) and sends it over Bluetooth to the beekeeper's phone. The phone forwards it to the server over TLS; readings delayed by up to 7 days without network are still accepted. The server rejects readings with a bad signature, a reused sequence number or an impossible timestamp, and scores the rest against configured bands (34–36 °C, 50–65 % humidity). The beekeeper checks the result from WhatsApp.

Every AI or rule-based output is a screening aid with fixed safety wording, not a diagnosis.
```

*About 430 words.* If the box has a character limit, shorten it in this order: drop the sensor bullet (the drawings cover it), then the copied-label numbers (field 4 covers them).

## 2. Prototype / demo link

```text
Source code (public): https://github.com/Sonal-ai/Pollinator/tree/codex/phased-integration
Demo video: [YOUTUBE UNLISTED LINK]
Test reports and screenshots: https://github.com/Sonal-ai/Pollinator/tree/codex/phased-integration/docs/qa
How to run it locally: docs/09-OPERATIONS-AND-LOCAL-INTEGRATION.md in the repository.

The demo runs the registry on a local test blockchain (Hardhat, chain 31337). The WhatsApp bot, Gemini and the Varroa model run against the live Meta, Google and AWS services. Sensor readings in the demo are simulated and labelled as such.
```

*If the registry reaches Polygon Amoy before you submit,* add the line `Registry on Polygon Amoy: https://amoy.polygonscan.com/address/[ADDRESS]` and change "a local test blockchain" to "Polygon's Amoy test network".

## 3. Drawings / schematics / design files

**Attach:** `DESIGN-DRAWINGS.pdf`. Open `docs/submission/DESIGN-DRAWINGS.html` in Chrome, click **Print / Save PDF**, and choose "Save as PDF".

```text
Attached: Honey Chain design drawings (3 pages).
1. System architecture: WhatsApp → webhook and worker → Gemini and the Varroa model → PostgreSQL and IPFS → registry contract through the relayer → jar QR code → buyer page.
2. Batch state machine: the seven stages, who may act at each one, and the four rules the contract enforces.
3. Sensor hive wiring (phase 2, not yet built): ESP32 DevKit; BME280 and DS3231 share I2C on GPIO21 (SDA) and GPIO22 (SCL), addresses 0x76 and 0x68; HX711 on GPIO32 (data) and GPIO33 (clock), reading four 50 kg load cells under the hive.

Source files in the repository: contracts/HoneyChain.sol, firmware/HoneyChainHive/, docs/02-TARGET-ARCHITECTURE.md.
```

## 4. Calculations / simulation

```text
A. Packing limit (stops a tested batch being diluted)
Packing is accepted only if jar count × jar weight ≤ harvested weight.
25 kg harvest: 50 × 500 g = 25.0 kg → accepted. 51 × 500 g = 25.5 kg → rejected by the contract ("Packaged quantity exceeds harvested quantity"). Checked in our contract tests and again in a gas-measurement run.

B. Blockchain cost per batch (measured gas, full lifecycle on Hardhat)
Harvest 300,361 gas · lab verification 106,082 · packing 58,562 · five handovers and the sale 40,089–47,776 each. Total 723,779 gas. Through the relayer each step adds 39,478 gas, so a full batch costs about 1.08 million gas.
At Polygon mainnet prices on 29 Oct 2026 (281 gwei; 1 POL = ₹8.84): 1.08 M × 281 gwei ≈ 0.30 POL ≈ ₹2.7 per batch, or about ₹0.05 per jar for 50 jars. Even at 5× that gas price it is about ₹13 per batch. On the Amoy test network it costs nothing.

C. Response time (measured)
Gemini: understanding a Hindi message 1.4 s, translating a reply 3.6 s, writing beekeeping advice 5.2 s. Varroa model (measured end to end from Delhi on 30 Oct 2026): about 4.6 s per photo once warm, about 16 s after a cold start. The bot gives each model 8 s and all three 20 s. If processing a message fails, it is retried up to 5 times with growing delays (2 s, 4 s, 8 s … up to 5 minutes), then flagged for review rather than silently dropped.

D. Hive health score (rules version inspection-rules-v2)
Temperature score = 100 within 34–36 °C, otherwise 100 − 15 × |T − 35|.
Humidity score = 100 within 50–65 %, otherwise 100 − 2 × |RH − 57.5|.
Score = 0.6 × temperature score + 0.4 × humidity score. 85 or more: within range; 50–84: attention; below 50: inspect.
Simulated heat stress, 40 °C and 75 %: 0.6 × 25 + 0.4 × 65 = 41 → INSPECT. Normal hive, 35 °C and 58 %: score 100 → WITHIN_RANGE. Readings older than 30 minutes give "insufficient data", never a healthy score.

E. Copied-label rule
Distance between two scans of one jar uses the haversine formula; speed = distance ÷ time between scans. Flag if the distance is over 100 km and the speed over 850 km/h (faster than an airliner) or the scans are 15 minutes apart or less; also flag 25 or more scans of one jar.
Example: Delhi, then Mumbai (about 1,150 km) 40 minutes later → about 1,720 km/h → flagged.

F. Running cost per use (assumptions stated)
Varroa: at most 2 GB memory × 4.6 s = 9.2 GB-seconds per photo ≈ ₹0.015 at AWS list price (an upper bound: billed time excludes upload). The monthly free tier of 400,000 GB-seconds covers at least 43,000 photos.
Gemini 3.1 Flash-Lite ($0.25 / $1.50 per million input / output tokens). Assuming 1,500 input and 300 output tokens per call and 3 calls per message: ≈ ₹0.24 per message. A pilot with 3,000 messages a month costs about ₹710.

G. Sensor hive data and power (phase 2, to be measured on the bench)
1 reading every 5 minutes = 288 a day, about 105,000 a year per hive.
The firmware keeps Bluetooth on all the time. Assuming 80–130 mA for an ESP32 with Bluetooth active (datasheet range, not yet measured), two 18650 cells (about 5,000 mAh) last about 1.6–2.6 days without sun. So the field version needs a solar panel, or deep sleep between readings.
```

## 5. Itemized BOM and cost

```text
A. What a beekeeper needs: their own phone with WhatsApp. Cost to them: ₹0.

B. Pilot running cost per month (estimate for 10 beekeepers, about 3,000 messages a month):
• Cloud server, 4 GB (app, PostgreSQL, Redis, WhatsApp worker): ₹1,300–2,200
• Gemini API (≈ ₹0.24 per message × 3,000): ≈ ₹700
• WhatsApp Cloud API: about 4,000 bot replies a month; the first 1,000 are free, then ≈ ₹0.115 each plus GST (Meta pricing from 1 Oct 2026): ₹350–450
• Domain name (TLS certificate is free): ≈ ₹80
• Backups and file storage: ≈ ₹100
• Varroa model on AWS Lambda: ₹0 within the free tier (≈ ₹0.007 per photo after it)
• IPFS storage for lab reports: ₹0 on a free tier at pilot volume
• Blockchain fees: ₹0 on the Amoy test network (≈ ₹2.7 per batch on Polygon mainnet)
Total: about ₹2,500–3,500 a month.

C. One-time pilot costs:
• Lab tests for 2 real batches (FSSAI honey parameters at an NABL lab): [QUOTE PENDING — ₹ per sample]
• Waterproof QR labels, 100 jars: ₹100–300 (estimate)
• Tamper-evident seals, 100 jars: ₹100–200 (estimate)

D. Phase-2 sensor hive, one per apiary (Indian online retail prices checked 29 Oct 2026; quotes pending):
• ESP32 DevKit (WROOM-32), 1: ₹420–560
• BME280 temperature, humidity and pressure sensor, 1: ₹290–400
• HX711 load-cell amplifier, 1: ₹45–120
• 50 kg load cells, 4: ₹200–300
• DS3231 real-time clock with backup cell, 1: ₹150–400
• Weighing platform (two plates under the hive), 1 set: ₹300–500 (estimate)
• Weatherproof IP65 box, cable glands and wiring: ₹250–400 (estimate)
• Power: two 18650 cells, holder, TP4056 charger, 3.3 V regulator, 6 V 3–5 W solar panel: ₹700–1,200 (estimate)
Total: about ₹2,400–3,900 per apiary.
```

## 6. Team roles and responsibilities

```text
[NAME 1], [branch/year], DTU: Team lead; WhatsApp bot, Gemini and the Varroa model on AWS; beekeeper interviews.
[NAME 2], [branch/year], DTU: Smart-contract registry, relayer and Polygon deployment.
[NAME 3], [branch/year], DTU: Web dashboard, buyer QR verification page, testing.
[NAME 4], [branch/year], DTU: Buyer survey and evidence, presentation and video.
[NAME 5 — optional]: Phase-2 sensor hive: firmware flashing, calibration and bench tests.
Mentor: [FACULTY NAME, DEPARTMENT, DTU]: [what they help with].

Facilities we already have: our own laptops and Android phones; active AWS, Google AI Studio and Meta developer accounts; the public code repository. Facilities we need: [DTU lab name] for soldering and sensor tests, and an introduction to an accredited honey-testing lab.
```

*Use exactly the same names and roles as Screen-1 field 11 and the video's last scene.* Combine roles if you're fewer than five.

## 7. 75-day milestones and current progress

**Already done (before Day 1):**

```text
Status on 29 Oct 2026:
• Registry contract v2 with relayer: done on a local test chain; 32 contract tests pass. Not yet on Polygon Amoy.
• Web dashboards for beekeeper, processor, lab, distributor, retailer and admin, including approvals and recall: done locally; 71 application tests pass and a 19-step run covers harvest → lab → packing → QR → recall.
• WhatsApp bot in 6 languages with voice notes: works with the live Meta and Gemini services [CONFIRM AFTER YOUR TESTING]; on 29 Oct we replaced Gemini models that Google had retired.
• Varroa model: deployed on AWS Lambda and answering in about 5 s once warm. Accuracy on Indian frame photos not yet measured; on a public-domain studio photo of a bee with a mite it answered "uncertain".
• Sensor hive firmware: written and tested on a computer; not yet run on a board.
• Field evidence: [N] beekeeper phone interviews and [M] buyer survey responses.
```

**75-day plan:**

```text
Days 1–10: Deploy registry and relayer on Polygon Amoy; move to a stable server; onboard 3–5 beekeepers from our interviews; record their current prices and record-keeping as a baseline. Done when: one harvest from a real beekeeper is on Amoy.
Days 11–25: Sign up one accredited lab (or university food-technology lab) and one small processor; run 2 real batches from harvest to jar QR; let beekeepers approve a harvest from WhatsApp itself instead of a wallet; add Punjabi. Done when: 2 batches show MATCH on the buyer page.
Days 26–40: Build the phase-2 sensor hive: buy parts, flash firmware, calibrate the scale, bench-test Bluetooth → phone → server and measure power draw. Test the Varroa model on 100+ labelled local frame photos. Done when: 48 h of real readings, and precision and recall reported.
Days 41–55: Field pilot: one sensor hive at a partner apiary and WhatsApp use by 5–10 beekeepers. Measure task time, reply time, failures and network problems. Done when: 2 weeks of pilot logs.
Days 56–65: Fix pilot issues; test the buyer page with 30+ buyers; security and privacy review; accessibility check. Done when: no open critical issues.
Days 66–75: Compare with the baseline; final demo, report and video. Done when: results against every target, including any we missed.
```

## 8. Technical gaps (what is not solved yet)

```text
1. Not on a public blockchain yet. The registry and relayer run only on a local test chain; the older contract on Amoy is version 1 and fails our compatibility checks.
2. Approving on-chain still needs a wallet. A WhatsApp harvest is saved as a pending request; it reaches the blockchain only when the beekeeper's enrolled account signs it in a MetaMask-type wallet. We plan an approval by one-time code inside WhatsApp, or approval through the beekeeper's co-operative account.
3. Varroa accuracy is unmeasured on Indian bees. The model has no labelled local test set yet, so we report no accuracy figure. In our 30 Oct test it returned "uncertain" for a clear studio photo of a mite on a bee, so it must be tested on real frame photos. A cold start takes about 16 s.
4. The sensor hive has not been built. The firmware has run only in computer tests: no calibration, power, heat or Bluetooth-range data yet. Readings reach WhatsApp only when the beekeeper asks; automatic alerts are not built.
5. A lab record proves who vouched, not what is in the jar. The chain shows which enrolled lab recorded which report; purity still depends on the lab's test. Which test (FSSAI parameters or NMR) and its cost per sample are not settled.
6. Copied labels are flagged after the fact. A suspicious QR code raises an admin alert; it does not block a sale. IP-based location is coarse.
7. Operations. No stable public server yet; the WhatsApp worker must run all the time; the business phone number still needs Meta verification for wider use.
8. Coverage. No Punjabi yet; voice notes recorded in noisy apiaries have not been tested.
9. Security. No external audit of the contract. Production dependencies show no known advisories, but 59 remain in development tools (Hardhat 2), pending a tooling upgrade.
```

## 9. Risks and mitigation

```text
1. No accredited lab partner in time → approach a university food-technology lab and pay for 2 samples at an NABL lab; until then, demo with a sample report clearly labelled as a sample.
2. Beekeepers don't trust or keep using a new tool → voice-first Hindi; onboarding through beekeepers we've already spoken to, KVKs and FPOs; ask for under 2 minutes per harvest.
3. Beekeepers have no wallet for approvals → WhatsApp one-time-code approval or co-operative account (gap 2), planned for Days 11–25.
4. Varroa model gives false results → only screening language, a "photo not clear enough" outcome, a 0.6 confidence threshold, and no treatment advice; publish precision and recall from 100+ local photos before claiming accuracy.
5. Poor network at apiaries → messages are saved before processing and retried; sensor readings are stored on the device and phone and accepted up to 7 days late.
6. AI models retired or slow (four Gemini models stopped working this month) → three-model fallback with time limits, keyword fallback, and a check of which models still respond before every release.
7. Copied QR labels → one signed code per jar, scan logging, impossible-travel and high-volume alerts, recall; tamper-evident seals in the pilot.
8. Relayer key stolen or gas price spike → the relayer holds no admin rights (tested); the contract can be paused and recalls still work; at ≈ ₹2.7 per batch, even a 5× spike stays small.
9. Sensor hardware delayed or over budget → the pilot does not depend on it: hardware is optional phase 2, and simulated data is always labelled.
10. Privacy → no names or phone numbers on-chain, only hashes; interviews only with consent; numbers hidden in all screenshots.
```

---

## Before you submit

- [ ] Every `[BRACKET]` replaced or its line deleted
- [ ] `DESIGN-DRAWINGS.pdf` saved and attached
- [ ] The Gemini fix is committed and pushed, so the public repository matches what the video shows
- [ ] Field 7's "Already done" matches what actually worked in your testing; if the WhatsApp bot didn't reply on a real phone, say so
- [ ] Numbers match Screen-1, the slides and the video: cost (₹0 / ₹2,500–3,500 a month / ₹2,400–3,900 per apiary), tests (71 and 32), timings
- [ ] Repository and Drive links open in an incognito window

## Where the numbers come from

- **Gas per step and the over-packing rejection:** a Hardhat run of the full lifecycle on 29 Oct 2026 (script kept outside the repository; it uses the same calls as `test/HoneyChain.test.js`).
- **Polygon gas price:** `eth_gasPrice` from a public Polygon mainnet node, 29 Oct 2026: 0x415dde27f4 wei ≈ 281 gwei.
- **POL and USD to INR:** Coinbase spot prices on 29 Oct 2026: 1 POL = ₹8.84; $1 = ₹95.23.
- **Gemini timings:** a live smoke test of `src/lib/whatsapp/gemini.ts`, 29 Oct 2026. **Varroa timings:** live AWS Lambda calls the same day.
- **Health score, copied-label and Varroa rules:** `src/lib/iot-health-model.ts`, `src/lib/anti-clone.ts` and `src/lib/vision-result.ts`. **Packing rule:** `contracts/HoneyChain.sol`, `packageBatch`. **Firmware pins and interval:** `firmware/HoneyChainHive/HoneyChainHive.ino`.
- **Test counts:** `npm run test:app` (71/71, 29 Oct 2026) and `docs/20-FINAL-LOCAL-INTEGRATION.md` (32 contract tests). **Dependency advisories:** `docs/10-DEVICE-TELEMETRY-AND-AI.md`.
- **WhatsApp pricing:** Meta's pricing page (1,000 free service messages per number a month, then charged from 1 Oct 2026): <https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing>. The ₹0.115 India rate is from news reports of Meta's rate card ([IBTimes](https://www.ibtimes.co.in/whatsapp-business-messages-become-paid-october-1-india-prices-rules-what-changes-906727), [NewsX](https://www.newsx.com/tech-and-auto/whatsapp-messages-to-cost-money-from-october-1-find-out-who-will-pay-what-the-charges-mean-and-check-the-complete-rate-list-278605/)); check it in Meta's INR rate card before quoting.
- **Gemini 3.1 Flash-Lite pricing:** third-party summaries of Google's price list ([pricepertoken](https://pricepertoken.com/pricing-page/model/google-gemini-3.1-flash-lite), [Maxim](https://www.getmaxim.ai/bifrost/llm-cost-calculator/provider/gemini/model/gemini-3.1-flash-lite)); confirm at <https://ai.google.dev/pricing>.
- **AWS Lambda:** list price $0.0000166667 per GB-second, with 400,000 GB-seconds free each month.
- **Sensor parts:** Indian online listings found on 29 Oct 2026, including [Robocraze BME280](https://robocraze.com/products/bme280-temperature-sensor-module) and [Controllerstech](https://shop.controllerstech.com/collections/all?page=3) for the HX711, load cell and DS3231. Prices change; get dated quotes before buying.
