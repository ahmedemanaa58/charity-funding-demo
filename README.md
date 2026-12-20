# Charity Funding, Budget & Procurement System — UI/UX Demo

Multi-folder React + Vite role-based graduation project demo showcasing an end-to-end traceable workflow linking **off-chain CBE EGP banking**, **4-state budget accounting**, **3 mandatory approval gates**, **off-chain document hashing (SHA-256)**, and an **internal EVM audit proof layer**.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

## 3-Minute Defense Demo Script

1. **Donor Dashboard (`Switch Role -> Donor`)**:
   - Inspect Funding Goal, **PSP-Raised vs. Bank-Settled** gap, CBE Designated Bank IBAN, and embedded campaign milestones.
   - Submit a mock EGP donation (notice it raises **PSP-Raised** only — not the **Settled Pool**, demonstrating Business Rule #4).
   - Click **"Verified On-Chain ✓"** on any donation or paid settlement to inspect the cryptographic Proof Modal (`txHash`, `blockNumber`, `bankRef`, `SHA-256`).
2. **Navbar → `Simulate Bank Settlement`**:
   - Click **Simulate Bank Settlement** to clear pending PSP donations into the CBE **Settled Pool** (`UC-05`).
3. **Institution Representative (`Switch Role -> Institution Rep`)**:
   - Click **"Fill Over-Cap Test Value"** and submit a budget to trigger the **Business Rule #1** error toast (`Cannot propose exceeding Settled Pool`).
   - Propose a valid budget or create a Purchase Request linked to an approved budget.
   - Inspect delivered `PO-2026-003`: click **Report Discrepancy** (to test Rule #3 payment block in Approver) or **Confirm Delivery & Submit Evidence**.
4. **Supplier (`Switch Role -> Supplier`)**:
   - Submit a quotation on open `PR-2026-005` (try **"Test Over-Budget Quote"** to trigger **Business Rule #2** in Approver Gate 2).
   - Mark issued POs delivered and upload Invoice + Delivery Note (auto-computes SHA-256 digest).
5. **Financial Approver (`Switch Role -> Financial Approver`)**:
   - **Gate 1**: Approve or request revision on proposed budgets (`BDG-2026-02`).
   - **Gate 2**: Approve valid quotation (`PR-2026-004`) or attempt to approve an over-budget quote (triggers **Business Rule #2** block).
   - **Gate 3**: Attempt payout on unconfirmed/discrepancy PO (triggers **Business Rule #3** block), then authorize CBE Bank Transfer on verified `PO-2026-002` — watch `Committed -> Paid` update live in the 4-State Budget Ledger with zero double-counting!
   - **Audit Trail**: Filter by `PENDING_RETRY` and click **Retry Anchor** to demonstrate resilient off-chain/on-chain recovery.
