CREATE TABLE "ManagedSigner" (
 "id" TEXT NOT NULL PRIMARY KEY,"beekeeperId" TEXT NOT NULL,"address" TEXT NOT NULL,"encryptedKey" TEXT NOT NULL,
 "active" BOOLEAN NOT NULL DEFAULT true,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "ManagedSigner_beekeeperId_fkey" FOREIGN KEY ("beekeeperId") REFERENCES "Beekeeper"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "ManagedSigner_beekeeperId_key" ON "ManagedSigner"("beekeeperId");
CREATE UNIQUE INDEX "ManagedSigner_address_key" ON "ManagedSigner"("address");
CREATE TABLE "ManagedApproval" (
 "id" TEXT NOT NULL PRIMARY KEY,"operationId" TEXT NOT NULL,"signerId" TEXT NOT NULL,"waId" TEXT NOT NULL,"waMessageId" TEXT NOT NULL,
 "notifiedAt" TIMESTAMP(3),"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "ManagedApproval_signerId_fkey" FOREIGN KEY ("signerId") REFERENCES "ManagedSigner"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "ManagedApproval_operationId_key" ON "ManagedApproval"("operationId");
CREATE UNIQUE INDEX "ManagedApproval_waMessageId_key" ON "ManagedApproval"("waMessageId");
CREATE INDEX "ManagedApproval_signerId_createdAt_idx" ON "ManagedApproval"("signerId","createdAt");
