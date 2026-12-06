/* Local-only rehearsal: a beekeeper with no wallet approves a harvest by WhatsApp tap, and the chain records it.
 * Needs: npm run db:local:start, npm run chain, node scripts/setup-integration-chain.cjs, migrations applied.
 * Run:   node scripts/with-integration-env.cjs scripts/verify-managed-approval.cjs */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
process.env.MANAGED_SIGNING = 'true';
process.env.MANAGED_SIGNER_KEY = process.env.MANAGED_SIGNER_KEY || crypto.randomBytes(32).toString('hex');
require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'CommonJS', moduleResolution: 'node' } });
const { ethers } = require('ethers');
const { PrismaClient } = require('@prisma/client');
const { createManagedSigner, bindManagedSigner, approveFromWhatsApp } = require('../src/lib/chain/managed-signing.ts');
const { OperationService } = require('../src/lib/chain/operations.ts');
const { ChainTransport } = require('../src/lib/chain/transport.ts');
const { ChainWorker } = require('../src/lib/chain/worker.ts');
const { hashEvidence, canonicalJSON } = require('../src/lib/evidence.ts');
const { payloadHash } = require('../src/lib/whatsapp/protocol.ts');
const db = new PrismaClient();

async function main() {
  if (new URL(process.env.DATABASE_URL).port !== '55432') throw new Error('Refusing to run outside the local test database');
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '../.local-data/integration-chain.json'), 'utf8'));
  const chain = new ChainTransport(), context = await chain.context();
  if (context.chainId !== 31337) throw new Error('Refusing to run outside the local test chain');
  const tag = Date.now().toString().slice(-7), waId = '91000' + tag;
  const farmer = await db.beekeeper.create({ data: { phone: '+' + waId, name: 'WhatsApp-only test farmer', region: 'Local prototype' } });
  await db.whatsAppUser.upsert({ where: { wa_id: waId }, create: { wa_id: waId, language: 'en' }, update: {} });
  const tap = { id: 'wamid.LOCAL' + tag, from: waId, timestamp: String(Math.floor(Date.now() / 1000)), type: 'interactive',
    interactive: { type: 'button_reply', button_reply: { id: 'harvest_approve', title: 'Approve' } } };
  await db.whatsAppInbox.create({ data: { id: tap.id, waId, payload: tap, payloadHash: payloadHash(tap), state: 'PROCESSED', processedAt: new Date() } });
  const step = (n, text, value) => console.log(`${n}. ${text}`, value);
  step(1, 'Synthetic farmer created without a wallet:', farmer.wallet === null);
  const { address } = await createManagedSigner(db, farmer.id);
  step(2, 'Cooperative-held key created for address', address);
  const admin = await new ethers.JsonRpcProvider(process.env.LOCAL_RPC_URL || 'http://127.0.0.1:8545').getSigner(0);
  const registry = new ethers.Contract(manifest.registryAddress, ['function grantRole(bytes32,address)'], admin);
  await (await registry.grantRole(ethers.id('BEEKEEPER_ROLE'), address)).wait();
  step(3, 'Admin granted the beekeeper role:', true);
  step(4, 'Address bound as the farmer wallet:', (await bindManagedSigner(db, chain, farmer.id)).wallet === address);
  const service = new OperationService(db, chain);
  const batchCode = 'HC-2026-LOCA-M' + tag.slice(-5);
  const op = await service.enqueue({ initiatedBy: 'whatsapp:' + farmer.id, key: 'managed-' + tag, requestHash: 'managed-' + tag, actorAddress: address, payload: {
    kind: 'CREATE_BATCH', batchCode, beekeeperId: farmer.id, honeyType: 'Mustard', quantityGrams: 5000, hivesHarvested: 1,
    harvestTimestamp: Math.floor(Date.now() / 1000) - 60, region: 'Local prototype', metadataCID: 'bafkreilocalmanagedapproval',
    metadataHash: hashEvidence(canonicalJSON({ batchCode, honeyType: 'Mustard', quantityGrams: 5000 })) } });
  step(5, 'Harvest waiting for the farmer:', op.state);
  const approved = await approveFromWhatsApp(db, service, { operationId: op.id, beekeeperId: farmer.id, waId, waMessageId: tap.id });
  step(6, 'Farmer tapped Approve; operation is', approved.operation.state);
  const worker = new ChainWorker(db, chain);
  let done;
  for (let i = 0; i < 15; i++) {
    await worker.runOnce();
    done = await db.chainOperation.findUniqueOrThrow({ where: { id: op.id } });
    if (['CONFIRMED', 'FAILED', 'NEEDS_REVIEW'].includes(done.state)) break;
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  step(7, 'Relayer submitted it; chain result', `${done.state} ${done.txHash ?? ''} ${done.lastError ?? ''}`.trim());
  const record = await chain.registry(context).getBatch(ethers.id(batchCode));
  step(8, 'On-chain beekeeper is the farmer address:', record.beekeeper.toLowerCase() === address);
  const notice = await db.whatsAppOutbox.findFirst({ where: { waId }, orderBy: { sequence: 'desc' } });
  step(9, 'WhatsApp confirmation queued:', JSON.stringify(notice?.payload?.text?.body ?? null));
  if (done.state !== 'CONFIRMED' || record.beekeeper.toLowerCase() !== address || !notice) process.exitCode = 1;
}
main().catch(error => { console.error('FAILED:', error.message); process.exitCode = 1; }).finally(() => db.$disconnect());
