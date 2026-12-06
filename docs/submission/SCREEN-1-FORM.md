# Screen-1 form: text to paste (Team Forager, Category II, REG-001-OP)

Each box below is ready to paste into the matching portal field. **Replace every `[BRACKET]`** with real data from the phone interviews, the consumer survey and the shop visit before submitting. If a number didn't come in, delete that line rather than guessing. Required fields: 1, 2, 6, 7, 9, 10, 11.

Facts behind each claim are listed under [Sources](#sources) at the end. Use the same sources on the PPT references slide.

---

## 1. Problem statement in simple language (required)

```text
Small beekeepers sell raw honey in bulk to traders at low prices, while honey mixed with sugar syrup is sold in shops as pure. In a 2020 investigation by the Centre for Science and Environment, only 5 of 22 samples from 13 leading brands passed every purity test, even though nearly all of those brands had first passed the standard Indian tests.

Buyers have no way to check where a jar came from or whether that exact batch passed a lab test, so honest beekeepers cannot prove their honey is genuine or earn more for it. Beekeepers also lose colonies to Varroa mites, heat and swarming because they notice problems late. Most digital tools assume an app, English literacy or a crypto wallet, so they rarely reach small beekeepers.
```

## 2. Where the problem was observed (required)

```text
We first identified the problem from published evidence: the CSE 2020 honey investigation and National Bee Board data. We then checked it directly in October 2026:
• Phone and WhatsApp interviews with [N] beekeepers from [DISTRICTS, STATES], found through [SOURCES, e.g. IndiaMART listings, beekeeping YouTube channels].
• An online survey of [M] honey buyers, mostly in Delhi NCR.
• Retail price checks at [n] honey shops near Delhi Technological University, Rohini, Delhi.

The solution is not tied to one place. It is designed for any beekeeping cluster in India.
```

## 3. Photographs / video / evidence (optional)

**Evidence summary:**

```text
Screenshots of WhatsApp conversations with [N] beekeepers (numbers hidden, shared with consent), notes from [k] phone interviews, charts from the buyer survey (n=[M]), photos of honey shelves and prices at [n] shops, and screen recordings of beekeepers trying our WhatsApp bot. [Add: photos of hives that beekeepers shared with permission, if any.]
```

**Evidence link:** `[GOOGLE DRIVE FOLDER LINK — set to "Anyone with the link can view"]`

## 4. Who is affected and approximate number

**Number box:**

```text
14,800+ registered beekeepers (National Bee Board, Oct 2025), plus honey buyers
```

**Beneficiary group box:**

```text
Small and marginal beekeepers and their co-operatives and FPOs. Also honey processors, testing labs and consumers buying honey.
```

*Why this number:* 14,859 is the official count of beekeepers registered on the Madhukranti portal as of 14 Oct 2025. The real number of beekeepers is higher, but we found no reliable official total, so we don't claim one.

## 5. Evidence of user / problem interaction

```text
Beekeepers (phone/WhatsApp interviews, [DATES], n=[N], [DISTRICTS/STATES]):
• Sold to [traders/processors] at ₹[A–B]/kg; price set by [the buyer / moisture check / ...].
• [n of N] faced a price cut or rejection over purity or moisture. Example: "[SHORT QUOTE]".
• [n of N] lost colonies in the last year, mainly to [CAUSE].
• [n of N] use WhatsApp daily and send voice notes. [n] tried our bot during the call: [WHAT HAPPENED, IN THEIR WORDS].

Honey buyers (online survey, n=[M], mostly Delhi NCR):
• [x]% are not fully sure the honey they buy is pure (rated 1–3 out of 5).
• [y]% would scan a QR code showing origin and lab report; [z]% would pay 10% or more for verified honey.

Retail: honey sells for ₹[C–D]/kg at [n] shops near DTU.

What we changed because of this: [e.g. made voice notes the main input / moved sensors to an optional phase 2 / added ...].
```

*Keep the last line.* Showing that user feedback changed the product is what this field is really looking for.

## 6. Existing situation, solutions and gaps (required)

```text
Today most small beekeepers sell raw honey in drums to traders or processors, with paper records or none. Purity testing is done by large buyers, and the result rarely travels with the honey to the jar. QR codes on branded jars usually open marketing pages, not batch-level evidence.

Existing solutions and their gaps:
• Madhukranti portal (National Bee Board, 2021): online registration and source traceability. About 14,859 beekeepers had registered by October 2025. From its public description it focuses on registration and source tracing through a web portal; we found no public feature that links a specific lab report to the jar a buyer holds, or that helps beekeepers with hive health.
• Lab testing (FSSAI parameters, NMR): reliable but costly, done per buyer, and the report is not tied to individual jars, so honey can still be diluted after testing.
• Blockchain/QR traceability pilots: usually expect every user to install an app and pay transaction fees, and they record whatever is entered, so they do not stop a tested batch being stretched into more jars.
• Hive monitoring products: mostly imported, app-based and designed for large apiaries.

Gap: no low-cost, WhatsApp-first system that ties an independent lab result to one batch, limits how many jars can be packed from it, and lets any buyer check it by scanning the jar, while also helping the beekeeper keep colonies healthy.
```

## 7. Proposed solution and what is new (required)

```text
Honey Chain is a WhatsApp-first traceability and hive-care system. A beekeeper works from a phone with WhatsApp: no app to install and no transaction fees to pay.

How it works:
1. The beekeeper logs a harvest in a guided WhatsApp chat, typing or sending voice notes in Hindi, Bengali, Marathi, Tamil, Telugu or English. The bot replies with a link to approve the harvest record.
2. The batch moves from processor to an independent lab and back. Every step is signed by the acting person's enrolled account and recorded on a Polygon-compatible blockchain registry. A relayer pays the transaction fee, so nobody needs to buy crypto tokens. (In the prototype, approval uses a MetaMask-type wallet; approving from inside WhatsApp is in our 75-day plan.)
3. Only an enrolled lab that is not the producer can mark a batch LAB_VERIFIED, by recording a fingerprint (hash) of its report. The report itself is stored on IPFS.
4. A batch can be packed only once, and jar count × jar weight can never exceed the harvested weight. This stops a tested batch being diluted into more jars.
5. Every jar gets its own QR code. A buyer scans it to see origin, lab report and handovers, and is warned if the batch was recalled or the label cannot be verified. If one code is scanned too often, or in places too far apart to be the same jar, the system flags it as a likely copied label for the admin.
6. A beekeeper sends a photo of a brood frame on WhatsApp. A YOLO computer-vision model screens it for Varroa mites and replies with the result and next steps (a screening aid, not a diagnosis).
7. Optional phase 2: one low-cost sensor hive per apiary records temperature, humidity and weight, and the beekeeper checks the hive's status and a rules-based health score in the same WhatsApp chat.

What is new: blockchain traceability on its own is not new. Our differences are (a) voice-first WhatsApp access in Indian languages, (b) rules in the registry that stop a lab-tested batch from being stretched or re-packed, and (c) hive-health help in the same chat, so the beekeeper benefits from day one, not only the buyer.
```

## 8. Sketch / diagram / conceptual model (optional)

**Architecture description:**

```text
Beekeeper (WhatsApp text, voice or photo) → Meta WhatsApp Cloud API → our Next.js server, which stores each message and processes it in a background worker → Gemini for speech and language understanding, and a YOLO11 model on AWS Lambda for Varroa screening → PostgreSQL (accounts, batches, readings) and IPFS (lab reports) → smart-contract registry (batch lifecycle, lab verification, packing limits, recall), with a relayer paying fees → one QR code per jar → public verification page for buyers. A web dashboard serves processors, labs, distributors, retailers and admins.

Phase 2 hardware: ESP32 + BME280 (temperature, humidity, pressure) + HX711 load cell + DS3231 clock → Bluetooth to the beekeeper's phone → MQTT → server. The firmware is written and tested on a computer; it has not yet run on a physical board.
```

**Diagram link:** `[GITHUB REPO LINK or CANVA/DIAGRAM LINK]`

## 9. Approximate cost and expected benefit (required)

**Estimated prototype cost box:**

```text
₹0 hardware for beekeepers (they use their own WhatsApp phone). Pilot running cost about ₹2,500–3,500 per month for cloud hosting, AI calls and messaging (estimate). Optional sensor hive about ₹2,400–3,900 per apiary (from online retail prices; quotes pending).
```

**Expected benefits box:**

```text
• Beekeepers: proof of purity and origin to show buyers, aiming for a better price than bulk trader rates (₹[A]/kg received vs ₹[C]/kg at retail in our checks), and earlier warning of Varroa and swarming.
• Buyers: [y]% of surveyed buyers said they would scan the code and [z]% would pay 10% or more for verified honey.
• Pilot targets we will measure: a harvest logged on WhatsApp in under 2 minutes, a buyer check in under 10 seconds, and 100% of packed jars traceable to one lab-verified batch.
```

*These are targets, not results.* Don't present them as measured outcomes.

## 10. 75-day work plan and milestone schedule (required)

```text
Days 1–10: Deploy the registry and relayer on Polygon Amoy testnet; move hosting to a stable server; onboard the first 3–5 beekeepers from our interviews onto the WhatsApp bot; record their current price and record-keeping as a baseline.
Days 11–25: Partner with one accredited honey-testing lab (or a university food-technology lab) and one small processor; run 2 real batches end to end from harvest to QR; let beekeepers approve a harvest from inside WhatsApp instead of a wallet; add Punjabi to the bot.
Days 26–40: Phase-2 sensor hive: buy parts, flash the firmware, calibrate the load cell, bench-test Bluetooth → phone → server. Evaluate the Varroa model on 100+ labelled frame photos from partner beekeepers and report precision and recall.
Days 41–55: Field pilot: one sensor hive at a partner apiary plus WhatsApp use by 5–10 beekeepers. Measure task time, bot reply time, failures and connectivity problems.
Days 56–65: Fix issues from the pilot; test the QR verification page with 30+ buyers; security and privacy review; accessibility check.
Days 66–75: Compare results with the baseline, prepare the final demo, report and video.
```

## 11. Team composition and member roles (required)

```text
[NAME 1], [branch/year], DTU: Team lead; WhatsApp bot and AI (Gemini, Varroa model); beekeeper outreach.
[NAME 2], [branch/year], DTU: Blockchain registry, relayer and Polygon deployment.
[NAME 3], [branch/year], DTU: Web dashboard, buyer QR verification page, testing.
[NAME 4], [branch/year], DTU: Beekeeper and buyer research, evidence, presentation and video.
[NAME 5 — optional]: Phase-2 hardware: ESP32 firmware, sensors, calibration.
Mentor: [FACULTY NAME, DEPARTMENT, DTU]: [what they help with].
```

*Combine roles if you're fewer than five.* Delete the mentor line if you have none.

## 12. Resource / facility requirements and entry TRL

**TRL dropdown:** choose **TRL 4** (technology validated in the lab), or the closest label to it in the list.

**Requirements box:**

```text
Where we start: the software works end to end on a local test setup. 71 application tests pass; 32 smart-contract tests passed in our last full run; a 19-step run covers harvest → lab → packaging → QR → recall. The Varroa model is deployed on AWS Lambda and answers in about 5 seconds once warm. Not done yet: public Polygon Amoy deployment, approving harvests from inside WhatsApp without a wallet, a real beekeeper pilot, and building the phase-2 sensor hive (firmware written, no board yet).

We need: (1) an introduction to an FSSAI/NABL-accredited honey testing lab for real reports; (2) beekeeper partners through the National Bee Board, a KVK or an FPO for the pilot; (3) DTU lab access for soldering and an enclosure for the sensor hive; (4) cloud credits for hosting during the pilot; (5) a faculty mentor in food technology or agriculture.
```

---

## Before you submit

- [ ] Every `[BRACKET]` replaced or its line deleted
- [ ] Team name is **Forager** everywhere, with no SIH branding anywhere
- [ ] Drive folder opens in an incognito window
- [ ] Numbers in fields 2, 5 and 9 match the slides exactly
- [ ] Field 12 status still matches reality (update it if Amoy gets deployed before Saturday)

## Sources

- PIB backgrounder on NBHM (Nov 2025): 14,859 beekeepers registered on Madhukranti as of 14 Oct 2025; India's natural honey production about 1.4 lakh MT in 2024. <https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc2025112682601.pdf>
- Madhukranti portal launch (April 2021), registration and source traceability: <https://www.tribuneindia.com/news/nation/agriculture-minister-launches-portal-for-traceability-of-source-of-honey-235955>
- CSE honey investigation (Dec 2020), 22 samples from 13 brands, only 5 passed all tests; most brands had first passed Indian tests: <https://www.theweek.in/news/biz-tech/2020/12/03/nearly-all-top-brands-of-honey-sold-is-adulterated-cse-study-reveals.html> and <https://www.drishtiias.com/daily-updates/daily-news-analysis/honey-adulteration/print_manually>
- Code facts (languages, roles, packing rule, Varroa flow): `src/lib/whatsapp/gemini.ts`, `src/lib/access-policy.ts`, `src/lib/whatsapp/handler.ts`, `docs/08-PROTOTYPE-IMPLEMENTATION-STATUS.md`; test counts from `npm run test:app` (71/71, 29 Oct 2026) and `docs/20-FINAL-LOCAL-INTEGRATION.md` (32 contract tests).
