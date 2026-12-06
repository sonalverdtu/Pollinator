# WhatsApp approval without a wallet

Added 6 December 2026. Closes gap 2 in the Screen-2 dossier: "v2 on-chain approval still needs a wallet signature".

## The problem

Registry v2 accepts a step only with an EIP-712 signature from the actor's own address. A beekeeper who only uses WhatsApp has no wallet, so a harvest logged in the bot stopped at "approve from your enrolled account".

## What happens now

1. The beekeeper logs a harvest in WhatsApp. The bot creates the batch request as before.
2. If the beekeeper has an active managed signer, the bot asks **Record it on the blockchain under your name?** with **Approve** and **Later** buttons. It says that the cooperative keeps the key and uses it only on their approval.
3. On **Approve**, the worker:
   1. checks the tap came through Meta's signed webhook from the beekeeper's own number, for the operation saved in their conversation;
   2. records that consent (`ManagedApproval`, keyed by Meta's message ID);
   3. decrypts that beekeeper's key and signs exactly that one operation;
   4. hands it to the existing relayer pipeline.
4. When the chain worker confirms the transaction, it queues **Your harvest is confirmed on the blockchain** to the same number, in the same database transaction.

The chain records the beekeeper's own address as the actor. Nothing about the registry, the relayer or the buyer page changes.

## Limits

- **Only `CREATE_BATCH` can be approved this way.** Custody handovers, lab results, packing and recalls still need a dashboard approval.
- **One key per beekeeper.** It is encrypted with AES-256-GCM under `MANAGED_SIGNER_KEY` and bound to that beekeeper ID and address, so a ciphertext copied to another row fails to decrypt.
- **The feature is off unless `MANAGED_SIGNING=true`** and a valid key are set.
- **The chain worker accepts the actor** only if it has an active dashboard account or an active managed signer with recorded consent for that exact operation.
- **A failed approval keeps the batch pending.** The bot asks the beekeeper to tap again, instead of retrying in the background.

## The trade-off, stated plainly

This is custody by the cooperative, like a bank holding a customer's signing authority. If the server and its encryption key were both stolen, an attacker could sign harvests for managed beekeepers. That would show up as harvest records with no matching consent row. Mitigations:

- keep the key outside the database;
- have only the operator CLI create signers;
- keep a per-operation consent record;
- let a beekeeper move to their own wallet later. The cooperative re-enrolls them; their earlier batches keep the old address.

## Set up

```powershell
node scripts/managed-signer.cjs create --beekeeper-id <id>   # prints the new address
# the admin grants BEEKEEPER_ROLE to that address (MetaMask deployment page or the admin tooling)
node scripts/managed-signer.cjs bind --beekeeper-id <id>
```

Then set `MANAGED_SIGNING=true` and `MANAGED_SIGNER_KEY` (64 hex characters, backed up) for the WhatsApp worker.

## Verification

- `npm run test:managed-signing` (5 tests) covers four things:
  - key binding;
  - the off switch;
  - consent recorded before signing;
  - a single signature per operation;
- it also checks two refusals: other beekeepers, and steps that need the dashboard;
- it covers the confirmation notice.
- `node scripts/with-integration-env.cjs scripts/verify-managed-approval.cjs` runs the whole path against PostgreSQL and the local chain: a farmer with no wallet, a granted role, a bound key, one tap, a relayed transaction, CONFIRMED, the on-chain beekeeper equal to the farmer's address, and the notice queued. It passed on 6 Dec 2026.
- Existing suites still pass: 76 app tests, 12 WhatsApp tests, 10 chain integration tests and the WhatsApp integration test.
