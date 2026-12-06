# Pollinator (Honey Chain)

**Proof of origin and hive health for every jar of honey, for beekeepers who only use WhatsApp.**

Team Forager · Delhi Technological University · SEVA First Innovation Challenge 2026 · Category II · REG-001-OP-298

A beekeeper logs a harvest on WhatsApp by voice or text, in Hindi or English, and approves it with one tap: no app, no wallet, no fees. An enrolled lab, never the producer, attaches its report. The batch can be packed only once, and never into more jars than it weighed. Each jar gets its own signed QR code, so a buyer can see the origin, the lab report and every handover. A recall reaches the next person who scans. In the same chat, the beekeeper can check hive readings and screen a frame photo for Varroa mites.

## What is real today, and what isn't

| Part | Status |
|---|---|
| Harvest → lab → custody → pack once → per-jar QR → scan → recall | Working end to end |
| WhatsApp bot, text and Hindi voice notes | Working with a real phone on Meta's test number |
| One-tap harvest approval in WhatsApp, no wallet | Working on the local test chain |
| Varroa photo screening (YOLO11 on AWS Lambda) | Answers in about 5 s. Accuracy not yet measured. |
| Hive health score | Rules for temperature, humidity and a sudden weight drop (possible swarm). Sensor data in the demo is simulated and labelled. |
| ESP32 sensor hive | Firmware written; field installation is Days 26–40 of the plan |
| Interviews, buyer survey, lab partner, real batch | Not done yet: Days 1–25 of the plan |

All numbers, with sources: [fact sheet](docs/submission/FACT-SHEET.md).

**Two code lines.** The [live demo](https://100.24.80.15.sslip.io) runs registry v1 on Polygon Amoy. The current build (branch `codex/phased-integration`) runs registry v2: every step is signed by its actor, and a relayer pays the gas. v2 runs end to end on a local test chain and goes to Amoy first in the plan.

## A three-minute tour

1. **The rules.** Open [contracts/HoneyChain.sol](contracts/HoneyChain.sol):
   - Only the current custodian can act on a batch.
   - Only an enrolled lab that isn't the batch's own beekeeper can verify it.
   - `packageBatch` refuses jar count × jar weight above the harvest, and refuses a second packing.
2. **The buyer page.** It never says "verified" unless the lab report it re-downloads from IPFS hashes to the value on-chain. It shows MATCH, MISMATCH or UNAVAILABLE, plus any recall: [src/app/verify](src/app/verify).
3. **Wallet-free approval.** The farmer taps Approve in WhatsApp, and the cooperative server signs with that farmer's key, kept encrypted ([src/lib/chain/managed-signing.ts](src/lib/chain/managed-signing.ts)). The chain records the farmer's own address. Rehearse it with `node scripts/with-integration-env.cjs scripts/verify-managed-approval.cjs`.
4. **Evidence.**
   - Screenshots and test reports: [docs/qa](docs/qa).
   - Drawings: [docs/submission/DESIGN-DRAWINGS.html](docs/submission/DESIGN-DRAWINGS.html).
   - Full test run: [docs/submission/TEST-RUN-2026-10-30.md](docs/submission/TEST-RUN-2026-10-30.md).

## What it does not claim

- A chain record cannot prove what is inside a jar. It proves which lab vouched for which batch, and that no more jars were packed than the batch weighed.
- A printed QR code can be photocopied. Copies are flagged by scan count and impossible travel, not blocked.
- Varroa and hive scores are screening aids, never a diagnosis.
- With wallet-free approval, the cooperative holds the farmer's key and uses it only on the farmer's tap. A farmer can move to their own wallet later.
- The contract is a provenance registry, not an NFT.

## Run it

```powershell
npm ci
npx prisma generate
npm run compile:chain
npm run test:app
npm run test:chain
npm run build -- --webpack
```

For the full local stack (PostgreSQL, Redis, Hardhat chain, workers and the WhatsApp webhook), follow the [local integration guide](docs/09-OPERATIONS-AND-LOCAL-INTEGRATION.md). It uses ignored private configuration and dedicated localhost ports. Read the installed Next.js guides before framework changes, as required by AGENTS.md.

## Engineering records

- **Architecture and audit:** [docs/README.md](docs/README.md), [target architecture](docs/02-TARGET-ARCHITECTURE.md).
- **Chain:**
  - [MetaMask deployment and role enrollment](docs/19-METAMASK-DEPLOYMENT-AND-NEXT-STEPS.md)
  - [HTTP rehearsal and Amoy handoff](docs/17-HTTP-REHEARSAL-AND-AMOY-HANDOFF.md)
  - [final local integration](docs/20-FINAL-LOCAL-INTEGRATION.md)
- **WhatsApp:**
  - [delivery runbook](docs/16-WHATSAPP-DELIVERY-RUNBOOK.md)
  - [approval without a wallet](docs/22-WHATSAPP-APPROVAL-WITHOUT-WALLET.md)
- **Devices:**
  - [telemetry and AI](docs/10-DEVICE-TELEMETRY-AND-AI.md)
  - [phone gateway](docs/13-PHONE-GATEWAY-AND-OFFLINE-QUEUE.md)
  - [firmware and bench plan](docs/14-HIVE-FIRMWARE-AND-BENCH-PLAN.md)
- **Operations:**
  - [cluster deployment and recovery](docs/11-CLUSTER-DEPLOYMENT-AND-RECOVERY.md)
  - [release containers](docs/18-RELEASE-CONTAINER-CHECKPOINT.md)
  - [phased publication](docs/21-PHASED-PUBLICATION.md)
- **Submission:**
  - [requirements](docs/07-SUBMISSION-REQUIREMENTS-AND-DOSSIER.md)
  - [Screen-1](docs/submission/SCREEN-1-FORM.md) and [Screen-2](docs/submission/SCREEN-2-FORM.md) text
  - [validation sprint kit](docs/submission/VALIDATION-KIT.md)

All test data is synthetic and labelled. The test accounts are not real farmers or labs.
