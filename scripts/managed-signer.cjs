/* Trusted operator CLI: never expose this script through a web endpoint. */
require('dotenv').config({ path: process.env.POLLINATOR_ENV_FILE || '.env', quiet: true });
require('ts-node').register({
  transpileOnly: true, compilerOptions: { module: 'CommonJS', moduleResolution: 'node' },
});
const { PrismaClient } = require('@prisma/client');
const { createManagedSigner, bindManagedSigner } = require('../src/lib/chain/managed-signing.ts');
const { ChainTransport } = require('../src/lib/chain/transport.ts');
const prisma = new PrismaClient();

// Usage:
//   node scripts/managed-signer.cjs create --beekeeper-id <id>   creates the encrypted key and prints its address
//   node scripts/managed-signer.cjs bind --beekeeper-id <id>     after the admin grants BEEKEEPER_ROLE to that address
async function main() {
  const [command, flag, beekeeperId] = process.argv.slice(2);
  if (!['create', 'bind'].includes(command) || flag !== '--beekeeper-id' || !beekeeperId) {
    throw new Error('Use: create|bind --beekeeper-id <id>');
  }
  if (command === 'create') {
    const { address, created } = await createManagedSigner(prisma, beekeeperId);
    console.log(created ? 'Managed signer created.' : 'This beekeeper already has a managed signer.');
    console.log('Address: ' + address);
    console.log('Next: grant BEEKEEPER_ROLE to this address on the registry, then run the bind command.');
    return;
  }
  const bound = await bindManagedSigner(prisma, new ChainTransport(), beekeeperId);
  console.log('Bound ' + bound.wallet + ' as the beekeeper wallet. WhatsApp approval works when MANAGED_SIGNING=true.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());
