# Screen-2 video script: Honey Chain (Team Forager)

**Target length 4:50** (the limit is 5:00). Each scene below has its time slot, what's on screen, and the words to say. Spend more than half the video on the working demo: "evidence of engineering progress" is the rubric item a video can prove best.

Replace `[BRACKETS]` with your survey and interview numbers, the same ones used in the Screen-1 form.

---

## Before you record

**Get the app ready**
- [ ] Apply the Gemini patch and the two Varroa `.env` lines, then restart the app **and** `npm run whatsapp:worker`.
- [ ] Have a test account logged in for each role you'll show: beekeeper (also registered on the WhatsApp bot), processor, lab and admin. See `docs/06-AUTHENTICATION-SETUP.md`.
- [ ] Prepare one batch in advance that's already at the processor, so the dashboard part doesn't depend on live typing. Record a fresh WhatsApp harvest as well, for scene 4.
- [ ] Decide how that harvest gets approved on camera. A WhatsApp harvest is only a pending request until the beekeeper's enrolled account signs it. Either use MetaMask with the beekeeper test wallet, or use the development-only **Approve with local test wallet** button (needs `LOCAL_TEST_SIGNING=true` and a `local-demo-` account; see `docs/09-OPERATIONS-AND-LOCAL-INTEGRATION.md`).
- [ ] **Warm up the Varroa model:** send one photo about 5 minutes before recording. The first call takes about 16 s, later ones about 5 s. Test the exact frame photo you'll use beforehand: on 30 Oct a studio close-up of a mite came back "uncertain", so pick a hive-frame photo that the model actually flags.
- [ ] Have a frame photo with visible mites on the phone (a sample from the Roboflow varroa dataset is fine).
- [ ] Have one simulated device ready on "Hive monitoring".

**Set up the recording**
- [ ] **Computer:** Windows Game Bar (Win+Alt+R) or OBS at 1920×1080. Use a 125% browser zoom, light theme, no other tabs, and notifications off.
- [ ] **Phone:** use its built-in screen recorder for the WhatsApp parts.
- [ ] **Voiceover:** record it separately in a quiet room, with the phone mic about 15 cm away.
- [ ] **Edit in Clipchamp** (built into Windows 11). Use it to blur phone numbers, add auto-captions, and speed up any waiting.

**Stay honest on screen**
- [ ] Label sped-up clips "2× speed".
- [ ] Label sensor data "Simulated sensor data".
- [ ] Label test accounts "Team test account". The WhatsApp beekeeper in the demo is you, not a real farmer, so don't imply otherwise.

---

## Scene 1 · Hook · 0:00–0:15

**Screen:** a honey jar on a table, close-up. Text overlay: *"Only 5 of 22 honey samples from 13 top brands passed every purity test." (CSE, 2020)*

**Say:**
> In 2020, investigators tested honey from thirteen leading Indian brands. Only five of twenty-two samples passed every purity test. If big brands can't be trusted, how does a small beekeeper prove their honey is real?

## Scene 2 · Problem and evidence · 0:15–0:45

**Screen:** blurred screenshots of the beekeeper WhatsApp chats, then the survey chart, then the shop-shelf price photo. Overlay the key numbers as they're spoken.

**Say:**
> We spoke to [N] beekeepers from [STATES]. They sell raw honey to traders for about ₹[A] a kilo, while honey sells in shops for ₹[C]. [n of N] had a price cut over purity they couldn't disprove. And in our survey of [M] buyers, [x]% weren't sure their honey is pure, but [y]% said they'd scan a code to check. The problem is proof, and beekeepers have no simple way to give it.

## Scene 3 · The idea in one picture · 0:45–1:05

**Screen:** the app's landing page, scrolling through the bee-box journey from hive to server to blockchain to jar. Pause on each stage as it's named.

**Say:**
> Honey Chain starts in WhatsApp: no app to install, no fees to pay. Each harvest becomes a batch. An independent lab verifies it, every handover is recorded on a blockchain registry, and every jar gets its own QR code. In the same chat the beekeeper gets help with hive health.

## Scene 4 · Demo: WhatsApp in Hindi · 1:05–1:35

**Screen (phone recording):**
1. Send "Hi". The menu appears: Farm & IoT, Market & AI Advice.
2. Send a **Hindi voice note**: "आज शहद का भाव क्या है?". The bot replies in Hindi. Add an English subtitle.
3. Tap **Log harvest**, choose Mustard, enter 5 kg, and confirm.
4. The bot replies with an approval link. Cut to the approval page, approve, and show "Confirmed on-chain". Label it "Team test account".

**Say:**
> Here's a beekeeper's phone. They ask in Hindi, by voice, what today's honey price is, and the bot answers in Hindi. Then they log a five-kilo mustard harvest in three taps. The bot sends a link, and once their enrolled account approves it, the harvest is on the blockchain. It works in six Indian languages.

## Scene 5 · Demo: Varroa check from a photo · 1:35–1:55

**Screen (phone):** choose **Bee health** and send the frame photo. Show the "Analyzing…" message, then the result.

**Say:**
> Varroa mites destroy colonies. The beekeeper sends a photo of a frame, and our YOLO model, running on AWS, screens it for mites in about five seconds. It's a screening aid, not a diagnosis, and the bot says so.

## Scene 6 · Demo: lab-verified custody · 1:55–2:35

**Screen (computer), using the prepared batch:**
1. Processor → **Custody**: hand the batch to the lab.
2. Lab → **Lab evidence**: upload the certificate PDF, sign, and the status changes to **LAB_VERIFIED**. Zoom in on the transaction hash.
3. Processor → **Packaging & labels**: pack 10 jars × 500 g, then **Print labels**.
4. Cut to the terminal running the contract tests, showing the line that rejects packing more than was harvested.

**Say:**
> Now the supply chain. The processor hands the batch to a lab. Only an enrolled lab that isn't the beekeeper can verify it, and it records a fingerprint of its report on-chain while the report itself goes to IPFS. Packing is allowed once, and the jars can never weigh more than the harvest. The contract rejects it, as this test shows. That stops a tested batch being diluted into more jars.

*If the registry is on Amoy by then, open the transaction on Polygonscan here and add: "This is live on Polygon's test network." If it's still the local chain, don't mention Polygonscan.*

## Scene 7 · Demo: what the buyer sees · 2:35–3:00

**Screen:**
1. Scan a printed QR code with the phone camera. **Verify Honey** opens, showing origin, lab report, handovers and the chain record.
2. As admin, open **Recall management** and recall the batch.
3. Scan again. The page shows "This batch has been recalled."

**Say:**
> A buyer scans the jar and sees where it came from, the lab report, and every handover. If something goes wrong, the admin recalls the batch, and the very next scan warns the buyer. Copied labels show up too: a code scanned too often, or too far apart, is flagged on the dashboard.

## Scene 8 · Demo: hive status (simulated) · 3:00–3:20

**Screen:** **Hive monitoring** with the "Simulated sensor data" label visible. Open the simulator, enter 40 °C and 75 % humidity, and send. The score drops to 41 (INSPECT). Then cut to the phone: tap **Farm & IoT → Hive status**, and the bot shows the reading and the score. Do this within 30 minutes of sending the reading, or the bot reports "insufficient data".

**Say:**
> Phase two adds a low-cost sensor hive; the firmware is written. Here, simulated readings go through the real signed pipeline: a heat spike drops the health score to forty-one, and the beekeeper sees it by checking hive status on WhatsApp.

## Scene 9 · Engineering and validation · 3:20–3:50

**Screen:** the architecture diagram. Then the terminal: `npm run test:app` ending in **pass 71**, then the contract test summary. Then a one-line "Not yet done" slide.

**Say:**
> Under the hood: Next.js and PostgreSQL, a background worker for WhatsApp, Gemini for speech and language, and a smart contract with a relayer that pays transaction fees, so farmers pay no fees. Seventy-one application tests and thirty-two contract tests pass. What's not done yet, honestly: deployment on the public Polygon test network, a pilot with real beekeepers, and building the sensor hive.

*If Amoy is deployed before you record, drop "deployment on the public Polygon test network" from that last sentence.*

## Scene 10 · Cost · 3:50–4:08

**Screen:** a table with three rows: Beekeeper hardware ₹0 · Sensor hive (optional) ₹2,400–3,900 per apiary · Pilot running cost about ₹2,500–3,500 per month.

**Say:**
> For the beekeeper it costs nothing: they use the phone they already have. The optional sensor hive costs about two and a half to four thousand rupees per apiary, and running the pilot about three thousand a month. All estimates, quotes pending.

## Scene 11 · 75-day plan and risks · 4:08–4:35

**Screen:** a milestone bar with six blocks (Days 1–10, 11–25, 26–40, 41–55, 56–65, 66–75), then three risks, each with its fix.

**Say:**
> In seventy-five days we'll deploy on Polygon's test network, run two real batches with an accredited lab, bench-test the sensor hive, and pilot with five to ten beekeepers. The main risks: finding a lab partner, beekeepers trusting a new tool, and model accuracy on local photos. Our answers: university labs as a backup, voice-first onboarding through people they know, and testing on a hundred local photos first.

## Scene 12 · Team and close · 4:35–4:50

**Screen:** team photo or name cards with roles, then the closing card: *Honey Chain · Team Forager · DTU · SEVA 2026*.

**Say:**
> We're Team Forager from DTU: [NAME] on the bot and AI, [NAME] on blockchain, [NAME] on the dashboard, and [NAME] on research. Honey Chain: proof of pure honey, from the hive to your hand.

---

## After editing

- [ ] Total length 4:50 or less. Check the exported file, not the timeline.
- [ ] Every phone number is blurred, and every interview screenshot was shared with consent.
- [ ] Sped-up clips, simulated data and test accounts are labelled on screen.
- [ ] The numbers spoken match the Screen-1 form and the slides exactly.
- [ ] Export at 1080p and upload to YouTube as **Unlisted**. Open the link in an incognito window and play it to the end.
- [ ] Paste the link into the Screen-2 "Video Pitch URL" field.
