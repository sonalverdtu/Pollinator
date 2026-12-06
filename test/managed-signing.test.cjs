require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'CommonJS', moduleResolution: 'node' } });
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ethers } = require('ethers');
process.env.MANAGED_SIGNER_KEY = 'ab'.repeat(32);
const { encryptSignerKey, decryptSignerKey, approveFromWhatsApp } = require('../src/lib/chain/managed-signing.ts');
const { forwardAuthorization, recoverApproval } = require('../src/lib/chain/protocol.ts');
const { queueApprovalConfirmation } = require('../src/lib/whatsapp/chain-notices.ts');

const context = { chainId: 31337, registryAddress: '0x' + '1'.repeat(40), forwarderAddress: '0x' + '2'.repeat(40), genesisHash: '0x' + '3'.repeat(64) };
function fixture(kind = 'CREATE_BATCH') {
  const wallet = ethers.Wallet.createRandom(), address = wallet.address.toLowerCase();
  const signer = { id: 's1', beekeeperId: 'b1', address, active: true, encryptedKey: encryptSignerKey(wallet.privateKey, 'b1', address), beekeeper: { wallet: address } };
  const approvals = new Map();
  const db = {
    managedSigner: { findUnique: async ({ where }) => where.beekeeperId === 'b1' ? signer : null },
    managedApproval: {
      findUnique: async ({ where }) => approvals.get(where.operationId) ?? null,
      upsert: async ({ where, create }) => { if (!approvals.has(where.operationId)) approvals.set(where.operationId, create); return approvals.get(where.operationId); },
    },
  };
  let op = { id: 'op1', kind, actorAddress: address, state: 'AWAITING_SIGNATURE', calldata: '0x1234' };
  const auth = forwardAuthorization(context, address, op.calldata, '0', Math.floor(Date.now() / 1000) + 600);
  const service = {
    signatures: [],
    loadForActor: async (id, actor) => { if (id !== op.id || actor !== op.actorAddress) throw new Error('not found'); return op; },
    prepareAuthorization: async () => auth,
    submitApproval: async (current, signature) => { service.signatures.push(recoverApproval(auth, signature).toLowerCase()); op = { ...current, state: 'READY', signature }; return op; },
  };
  return { signer, db, service, approvals, input: { operationId: 'op1', beekeeperId: 'b1', waId: '919800000000', waMessageId: 'wamid.1' } };
}

test('managed keys are bound to their beekeeper and address', () => {
  const wallet = ethers.Wallet.createRandom(), address = wallet.address.toLowerCase();
  const sealed = encryptSignerKey(wallet.privateKey, 'b1', address);
  assert.equal(decryptSignerKey(sealed, 'b1', address), wallet.privateKey);
  assert.throws(() => decryptSignerKey(sealed, 'b2', address));
  assert.throws(() => decryptSignerKey(sealed, 'b1', '0x' + '9'.repeat(40)));
});

test('a WhatsApp approval is refused unless managed signing is switched on', async () => {
  const f = fixture();
  delete process.env.MANAGED_SIGNING;
  await assert.rejects(approveFromWhatsApp(f.db, f.service, f.input), /not enabled/);
  assert.equal(f.service.signatures.length, 0);
});

test('a confirmed tap records consent first, then signs as the beekeeper, once', async () => {
  process.env.MANAGED_SIGNING = 'true';
  const f = fixture();
  const first = await approveFromWhatsApp(f.db, f.service, f.input);
  assert.equal(first.repeated, false); assert.equal(first.operation.state, 'READY');
  assert.deepEqual(f.service.signatures, [f.signer.address]);
  assert.equal(f.approvals.get('op1').waMessageId, 'wamid.1');
  const again = await approveFromWhatsApp(f.db, f.service, { ...f.input, waMessageId: 'wamid.2' });
  assert.equal(again.repeated, true); assert.equal(f.service.signatures.length, 1);
});

test('managed keys never sign other beekeepers or dashboard-only steps', async () => {
  process.env.MANAGED_SIGNING = 'true';
  const custody = fixture('TRANSFER_CUSTODY');
  await assert.rejects(approveFromWhatsApp(custody.db, custody.service, custody.input), /dashboard/);
  const other = fixture();
  await assert.rejects(approveFromWhatsApp(other.db, other.service, { ...other.input, beekeeperId: 'b2' }), /no WhatsApp approval account/);
  const unbound = fixture(); unbound.signer.beekeeper.wallet = null;
  await assert.rejects(approveFromWhatsApp(unbound.db, unbound.service, unbound.input), /no WhatsApp approval account/);
  assert.equal(custody.service.signatures.length + other.service.signatures.length + unbound.service.signatures.length, 0);
});

test('chain confirmation queues one WhatsApp notice to the approving number', async () => {
  const approval = { id: 'a1', operationId: 'op1', waId: '919800000000', waMessageId: 'wamid.1', notifiedAt: null };
  const outbox = [];
  const tx = {
    managedApproval: { findUnique: async () => approval, update: async ({ data }) => Object.assign(approval, data) },
    whatsAppInbox: { findUnique: async () => ({ id: 'wamid.1', waId: approval.waId }) },
    whatsAppUser: { findUnique: async () => ({ language: 'hi' }) },
    whatsAppOutbox: { create: async ({ data }) => outbox.push(data) },
  };
  const op = { id: 'op1', kind: 'CREATE_BATCH', txHash: '0x' + 'a'.repeat(64), payload: { batchCode: 'HC-1' } };
  assert.equal(await queueApprovalConfirmation(tx, op), true);
  assert.equal(await queueApprovalConfirmation(tx, op), false);
  assert.equal(outbox.length, 1); assert.equal(outbox[0].payload.to, approval.waId); assert.equal(outbox[0].inboxId, 'wamid.1');
  assert.match(outbox[0].payload.text.body, /HC-1/);
  assert.equal(await queueApprovalConfirmation(tx, { ...op, kind: 'VERIFY_LAB' }), false);
});
