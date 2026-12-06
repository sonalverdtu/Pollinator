import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { ethers } from 'ethers';
import { Prisma, type PrismaClient } from '@prisma/client';
import { FORWARD_TYPES, OperationError, type ForwardAuthorization } from './protocol';
import type { OperationService } from './operations';
import type { ChainTransport } from './transport';

// WhatsApp-confirmed approval for beekeepers without a wallet. The cooperative server keeps one key per
// beekeeper, encrypted at rest, and uses it only for an operation that beekeeper confirmed from their own
// WhatsApp number (a Meta-signed webhook). This is custody by the cooperative, and the UI says so.

export const MANAGED_KINDS = ['CREATE_BATCH'] as const;

export function managedSigningEnabled() {
  return process.env.MANAGED_SIGNING === 'true' && /^[a-fA-F0-9]{64}$/.test(process.env.MANAGED_SIGNER_KEY || '');
}
function key() {
  const value = process.env.MANAGED_SIGNER_KEY;
  if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) throw new OperationError('Managed signing is not configured', 503);
  return Buffer.from(value, 'hex');
}
const keyContext = (beekeeperId: string, address: string) => `managed-signer:${beekeeperId}:${address.toLowerCase()}`;
export function encryptSignerKey(privateKey: string, beekeeperId: string, address: string) {
  const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm', key(), iv);
  cipher.setAAD(Buffer.from(keyContext(beekeeperId, address)));
  const encrypted = Buffer.concat([cipher.update(privateKey, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map(value => value.toString('base64url')).join('.');
}
export function decryptSignerKey(value: string, beekeeperId: string, address: string) {
  try {
    const parts = value.split('.');
    if (parts.length !== 3) throw new Error('Invalid ciphertext');
    const [iv, tag, encrypted] = parts.map(part => Buffer.from(part, 'base64url'));
    const cipher = createDecipheriv('aes-256-gcm', key(), iv);
    cipher.setAAD(Buffer.from(keyContext(beekeeperId, address))); cipher.setAuthTag(tag);
    return Buffer.concat([cipher.update(encrypted), cipher.final()]).toString('utf8');
  } catch { throw new OperationError('The managed signing key is unavailable', 503); }
}

/** Trusted operator CLI only. Creates the key; the admin must then grant the beekeeper role to its address. */
export async function createManagedSigner(db: PrismaClient, beekeeperId: string) {
  const farmer = await db.beekeeper.findUnique({ where: { id: beekeeperId }, include: { managedSigner: true } });
  if (!farmer) throw new OperationError('The beekeeper profile must already exist.', 404);
  if (farmer.managedSigner) return { address: farmer.managedSigner.address, created: false };
  if (farmer.wallet) throw new OperationError('This beekeeper already has their own wallet; keep using it.');
  const wallet = ethers.Wallet.createRandom(), address = wallet.address.toLowerCase();
  await db.managedSigner.create({ data: { beekeeperId, address, encryptedKey: encryptSignerKey(wallet.privateKey, beekeeperId, address) } });
  return { address, created: true };
}

/** Binds the managed address as the beekeeper's wallet once it holds only the beekeeper role on the registry. */
export async function bindManagedSigner(db: PrismaClient, chain: Pick<ChainTransport, 'context' | 'registry'>, beekeeperId: string) {
  const signer = await db.managedSigner.findUnique({ where: { beekeeperId }, include: { beekeeper: true } });
  if (!signer || !signer.active) throw new OperationError('Create a managed signer for this beekeeper first.', 404);
  const registry = chain.registry(await chain.context());
  const roles = [ethers.ZeroHash, ...['BEEKEEPER', 'LAB', 'PROCESSOR', 'DISTRIBUTOR', 'RETAILER'].map(role => ethers.id(role + '_ROLE'))];
  const held = await Promise.all(roles.map(role => registry.hasRole(role, signer.address)));
  if (!held[1] || held.some((value, index) => index !== 1 && value)) throw new OperationError('Grant this address the beekeeper role, and no other role, on the registry first.');
  return db.$transaction(async tx => {
    const farmer = await tx.beekeeper.findUniqueOrThrow({ where: { id: beekeeperId } });
    if (farmer.wallet && farmer.wallet.toLowerCase() !== signer.address) throw new OperationError('This beekeeper already has another wallet.');
    if (!farmer.wallet && await tx.honeyBatch.count({ where: { beekeeperId } })) throw new OperationError('A profile with earlier batches needs migration review before binding a wallet.');
    if (await tx.beekeeper.findFirst({ where: { id: { not: beekeeperId }, wallet: { equals: signer.address, mode: 'insensitive' } }, select: { id: true } })) throw new OperationError('This address belongs to another beekeeper.');
    return tx.beekeeper.update({ where: { id: beekeeperId }, data: { wallet: signer.address }, select: { id: true, wallet: true } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}

export async function activeManagedSigner(db: Pick<PrismaClient, 'managedSigner'>, beekeeperId: string, wallet: string | null) {
  if (!managedSigningEnabled() || !wallet) return null;
  const signer = await db.managedSigner.findUnique({ where: { beekeeperId } });
  return signer?.active && signer.address === wallet.toLowerCase() ? signer : null;
}

export interface WhatsAppApproval { operationId: string; beekeeperId: string; waId: string; waMessageId: string }
/** Signs one operation after the beekeeper's own WhatsApp confirmation. Repeating the same tap is harmless. */
export async function approveFromWhatsApp(db: PrismaClient, service: Pick<OperationService, 'loadForActor' | 'prepareAuthorization' | 'submitApproval'>, input: WhatsAppApproval) {
  if (!managedSigningEnabled()) throw new OperationError('WhatsApp approval is not enabled', 503);
  const signer = await db.managedSigner.findUnique({ where: { beekeeperId: input.beekeeperId }, include: { beekeeper: true } });
  if (!signer?.active || signer.beekeeper.wallet?.toLowerCase() !== signer.address) throw new OperationError('This beekeeper has no WhatsApp approval account', 403);
  const op = await service.loadForActor(input.operationId, signer.address);
  if (!(MANAGED_KINDS as readonly string[]).includes(op.kind)) throw new OperationError('This step must be approved from the dashboard', 403);
  const earlier = await db.managedApproval.findUnique({ where: { operationId: op.id } });
  if (earlier && op.state !== 'AWAITING_SIGNATURE') return { operation: op, repeated: true };
  const auth: ForwardAuthorization = await service.prepareAuthorization(op);
  const wallet = new ethers.Wallet(decryptSignerKey(signer.encryptedKey, signer.beekeeperId, signer.address));
  if (wallet.address.toLowerCase() !== signer.address) throw new OperationError('The managed signing key does not match its address', 503);
  // Record the beekeeper's consent before the key is used, so every managed signature has its WhatsApp evidence.
  await db.managedApproval.upsert({ where: { operationId: op.id }, update: {},
    create: { operationId: op.id, signerId: signer.id, waId: input.waId, waMessageId: input.waMessageId } });
  const signature = await wallet.signTypedData(auth.domain, FORWARD_TYPES, auth.message);
  const operation = await service.submitApproval(await service.loadForActor(op.id, signer.address), signature);
  return { operation, repeated: false };
}
