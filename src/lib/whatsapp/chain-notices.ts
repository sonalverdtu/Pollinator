import type { Prisma, ChainOperation } from '@prisma/client';
import { getExplorerTxUrl } from '../chain/config';
import { payloadHash, validateOutgoing } from './protocol';

// Tells a beekeeper who approved from WhatsApp that the chain confirmed their harvest. It is written in the
// same transaction that confirms the operation, and delivered by the WhatsApp worker's durable outbox.
export function confirmationText(batchCode: string, txHash: string, lang: string) {
  const explorer = getExplorerTxUrl(txHash);
  const proof = explorer ?? `Tx ${txHash.slice(0, 18)}…`;
  return lang === 'hi'
    ? `✅ आपकी फसल ब्लॉकचेन पर दर्ज हो गई।\nबैच: ${batchCode}\n${explorer ? 'देखें: ' : ''}${proof}`
    : `✅ Your harvest is confirmed on the blockchain.\nBatch: ${batchCode}\n${explorer ? 'View: ' : ''}${proof}`;
}

export async function queueApprovalConfirmation(tx: Prisma.TransactionClient, op: Pick<ChainOperation, 'id' | 'kind' | 'txHash' | 'payload'>) {
  if (op.kind !== 'CREATE_BATCH' || !op.txHash) return false;
  const approval = await tx.managedApproval.findUnique({ where: { operationId: op.id } });
  if (!approval || approval.notifiedAt) return false;
  const inbox = await tx.whatsAppInbox.findUnique({ where: { id: approval.waMessageId }, select: { id: true, waId: true } });
  if (!inbox || inbox.waId !== approval.waId) return false;
  const user = await tx.whatsAppUser.findUnique({ where: { wa_id: approval.waId }, select: { language: true } });
  const batchCode = String((op.payload as { batchCode?: unknown })?.batchCode ?? '');
  const payload = { messaging_product: 'whatsapp', recipient_type: 'individual', to: approval.waId, type: 'text',
    text: { preview_url: false, body: confirmationText(batchCode, op.txHash, user?.language ?? 'en') } };
  validateOutgoing(payload, approval.waId);
  await tx.whatsAppOutbox.create({ data: { inboxId: inbox.id, waId: approval.waId, payload, payloadHash: payloadHash(payload) } });
  await tx.managedApproval.update({ where: { id: approval.id }, data: { notifiedAt: new Date() } });
  return true;
}
