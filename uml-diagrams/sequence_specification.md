# UML 2.5 Sequence Diagram Specification
**Charity Funding, Budget & Procurement Management System**  
*(10 Lifelines · 4 Chronological Phases · 60 Messages · Cross-Synced with Use Case, Activity & Class Diagrams)*

> [!NOTE]
> All Sequence Diagram deliverables are synchronized with the finalized Use Case, Activity, and Class diagrams:
> - **Print-Ready Vector PDF:** [charity_sequence_diagram.pdf](file:///C:/Users/DELL/.gemini/antigravity/brain/235a3672-074f-4c87-80c4-d2717383de7e/charity_sequence_diagram.pdf)
> - **Standalone Vector SVG:** [charity_sequence_diagram.svg](file:///C:/Users/DELL/.gemini/antigravity/brain/235a3672-074f-4c87-80c4-d2717383de7e/charity_sequence_diagram.svg)
> - **Interactive HTML Viewer:** [sequence_diagram.html](file:///C:/Users/DELL/.gemini/antigravity/brain/235a3672-074f-4c87-80c4-d2717383de7e/sequence_diagram.html)

---

## 1. Cross-Diagram Traceability (Lifelines ↔ Swimlanes ↔ Classes ↔ Use Cases)

| Sequence Lifeline | Class Diagram Mapping | Activity Swimlane | Key Use Cases Covered |
|---|---|---|---|
| **`:Donor`** | `Donor` (`«actor»`, inherits `User`) | Donor | `UC-01`, `UC-02`, `UC-06` |
| **`:WebPortal`** | `WebPortal` (`«boundary / UI»`) | Donor / Read-Only Dashboard | `UC-01`, `UC-02`, `UC-06` |
| **`:InstitutionRep`** | `InstitutionRep` (`«actor»`, inherits `User`) | Institution Representative | `UC-07`, `UC-08`, `UC-12`, `UC-17`, `UC-19`–`UC-21`, `UC-29` |
| **`:Supplier`** | `Supplier` (`«actor / entity»`) | Supplier (Pre-Approved) | `UC-14`, `UC-17`, `UC-18`, `UC-20`–`UC-21` |
| **`:FinancialApprover`** | `FinancialApprover` (`«actor»`, inherits `User`) | Financial Approver | `UC-05`, `UC-10`–`UC-11`, `UC-15`–`UC-16`, `UC-23`, `UC-25`–`UC-26`, `UC-29` |
| **`:ApplicationBackend`** | `CampaignDonationController`, `BudgetProcurementController`, `SettlementAuditController` + Off-Chain Entities | Application Backend | `UC-03`–`UC-05`, `UC-07`–`UC-10`, `UC-12`–`UC-13`, `UC-17`, `UC-22`, `UC-24`, `UC-28`–`UC-29` |
| **`:PSPGateway`** | `PSPGateway` (`«boundary / PSP»`) | PSP (Payment Gateway) | `UC-03` |
| **`:DesignatedBank`** | `BankGateway` + `DesignatedBank` (`«entity / CBE-supervised bank»`) | Designated Banking Institution | `UC-03`, `UC-05`, `UC-27` |
| **`:BlockchainGateway`** | `BlockchainGateway` (`«boundary / web3 + event reader»`) | Fork/Join Branch B + Event Indexer | `UC-04`, `UC-06`, `UC-10`, `UC-17`, `UC-22`, `UC-24`, `UC-28` |
| **`:CharityFundingContract`** | `CharityFundingContract` (`«smart contract / core»`) | Blockchain Network (Smart Contract) | Internal EVM Audit Layer (Rule #5) |

---

## 2. UML 2.5 Combined Fragments & Business Rule Enforcement

| Phase | Combined Fragment | Purpose & Rule Alignment |
|---|---|---|
| **Phase 1** | `alt [Payment verified / Payment failed]` | Ensures `UC-04` runs only after verified PSP callback (`UC-03`). |
| **Phase 1** | `par [F1 -> J1]` + `opt [Blockchain Anchor Failed]` | Mirrors Activity Fork/Join `F1 → J1`: off-chain DB confirmation (`Branch A`) runs concurrently with on-chain proof (`Branch B`). Anchor failures queue `retryPendingAnchors()` without failing payment. |
| **Phase 1** | Bank Reconciliation (`#14`–`#18`) | Enforces **Rule #1 & Rule #4**: PSP confirmation and incoming CBE bank settlement are separate financial events; only settled funds enter `settledPoolAmount`. |
| **Phase 2** | `loop` + `alt [Gate 1: Approved / Revision]` | Enforces **Rule #1** (`UC-09` double validation) and `UC-10`/`UC-11` budget revision loop. |
| **Phase 2** | `loop` + `alt [Gate 2: Approved / Correction]` | Enforces **Rule #2** (`UC-13` double validation), `UC-15`/`UC-16`, and **corrected `UC-17`**: `InstitutionRep` issues PO to `Supplier`, `ApplicationBackend` commits off-chain ledger (`Available → Committed`), and `CharityFundingContract` executes `submitPurchaseOrder(poNum)` without budget commitment logic. |
| **Phase 3** | `loop` + `opt [Delivery Discrepancy]` | Enforces **Rule #3** delivery-before-payment (`UC-18`, `UC-19`, `UC-20`). |
| **Phase 3** | `loop` + `alt [Evidence Approved / Correction]` | Enforces **Rule #3 & Rule #5**: sensitive docs & children's PII stay off-chain (`storeAndHashEvidence`), only SHA-256 hashes are anchored and verified on-chain (`UC-21`–`UC-25`). |
| **Phase 4** | `alt [Transfer successful / Transfer failed]` | Enforces **Rule #3** Gate 3 (`UC-26` → `UC-27`) and conditional `UC-28` (`Paid` never increments if bank transfer fails). |
| **Phase 4** | `par [F2 -> J2]` + `opt [Blockchain Anchor Failed]` | Mirrors Activity Fork/Join `F2 → J2`: off-chain `Committed → Paid` ledger & audit trail (`Branch A`) runs concurrently with on-chain settlement proof (`Branch B`) + retry resilience. |
| **Phase 4** | Milestones & Event-Indexed Donor UI (`#53`–`#60`) | `InstitutionRep` updates campaign milestones (`UC-07`), `CharityFundingContract` emits events, `BlockchainGateway` indexes them into `ApplicationBackend`, and `Donor` views read-only updates via `WebPortal` without direct Web3 access or raw hashes. |

---

## 3. PlantUML Source (Copy for Thesis / Overleaf / PlantUML)

```plantuml
@startuml
skinparam shadowing false
autonumber

actor Donor
boundary WebPortal
actor InstitutionRep
actor Supplier
actor FinancialApprover
control ApplicationBackend
boundary PSPGateway
entity DesignatedBank
boundary BlockchainGateway
entity CharityFundingContract

== PHASE 1: Campaign Publishing, Donation, PSP Verification & Bank Settlement [UC-01..UC-07] ==
InstitutionRep -> ApplicationBackend : manageCampaign(data) -> publish() [UC-07]
Donor -> WebPortal : browseCampaigns() & makeDonation(cId, amt EGP) [UC-01, UC-02]
WebPortal -> ApplicationBackend : submitDonationOrder(cId, amt) [UC-02]
ApplicationBackend -> PSPGateway : processPayment(amt) [UC-03]
PSPGateway --> ApplicationBackend : signedCallback(sig, ref, status) [UC-03]
ApplicationBackend -> ApplicationBackend : verifyPspCallback(sig, ref) [UC-03]

alt Payment verified
  par F1 -> J1 · Branch A: Application Backend (Off-Chain DB)
    ApplicationBackend -> ApplicationBackend : recordConfirmedDonation(dId) & confirmPspReceipt(ref) [UC-04]
  else Branch B: Blockchain Network (Smart Contract)
    ApplicationBackend ->> BlockchainGateway : recordDonationOnChain(cId, amt) [UC-04, UC-06]
    BlockchainGateway -> CharityFundingContract : recordVerifiedDonation(cId, amt)
    CharityFundingContract --> BlockchainGateway : emit DonationVerifiedEvent(txHash)
    opt Blockchain Anchor Failed
      BlockchainGateway -> BlockchainGateway : retryPendingAnchors() [preserve DB; PENDING_RETRY]
    end
  end
  BlockchainGateway --> ApplicationBackend : readContractEvents() & processIndexedEvents()
  ApplicationBackend --> WebPortal : updatePlatformRecords(verifiedDonation)
  WebPortal --> Donor : viewDonationHistory() [UC-06 · Read-Only, No Raw Hashes]
else Payment failed
  ApplicationBackend --> Donor : logFailure & notifyPaymentFailed() [abort]
end

PSPGateway ->> DesignatedBank : clearIncomingFunds(dId, amt EGP) [UC-03]
FinancialApprover -> ApplicationBackend : reconcileIncomingSettlement() [UC-05 · Rule #4]
ApplicationBackend -> DesignatedBank : reconcileSettlement() / provideStatement(ref) [UC-05]
DesignatedBank --> ApplicationBackend : incomingSettlementConfirmed(bankRef, settledAmt)
ApplicationBackend -> ApplicationBackend : markBankSettled() & creditSettledPool(cId, amt) [UC-05 · Rule #1]

== PHASE 2: Budget Approval (Gate 1), Procurement, Purchase Approval (Gate 2) & Corrected PO [UC-08..UC-17] ==
loop Until Budget Approved — Gate 1
  InstitutionRep -> ApplicationBackend : proposeBudget(cId, amt) [UC-08]
  ApplicationBackend -> ApplicationBackend : validateSettledFunds(cId, amt) [UC-09 · Rule #1]
  FinancialApprover -> ApplicationBackend : reviewBudget() & re-validateSettledFunds() [UC-09, UC-10]
  alt Gate 1: Approved
    FinancialApprover -> ApplicationBackend : approveBudget(bId) -> activateBudget(bId) [UC-10]
    ApplicationBackend ->> BlockchainGateway : anchorBudgetApproval(bId, cap) [UC-10]
    BlockchainGateway -> CharityFundingContract : anchorBudgetApproval(bId, cap) [emit Event]
  else Gate 1: Revision required
    FinancialApprover --> InstitutionRep : requestRevision(reason) [UC-11]
  end
end

Supplier -> ApplicationBackend : submitQuotation(reqId, quotedAmt) [UC-14]

loop Until Purchase Approved — Gate 2 · Rule #2
  InstitutionRep -> ApplicationBackend : submitPurchaseRequest(reqId, selectedQuote) [UC-12]
  ApplicationBackend -> ApplicationBackend : validateRemainingBudget(bId, amt) [UC-13]
  FinancialApprover -> ApplicationBackend : reviewPurchaseRequest() & re-validateBudget() [UC-13, UC-15]
  alt Gate 2: Approved
    FinancialApprover -> ApplicationBackend : approvePurchaseRequest(reqId) [UC-15]
    InstitutionRep -> Supplier : issuePurchaseOrder(poNum) [UC-17]
    ApplicationBackend -> ApplicationBackend : commitFunds(amt) [Available -> Committed]
    ApplicationBackend ->> BlockchainGateway : submitPurchaseOrderOnChain(poNum) [UC-17]
    BlockchainGateway -> CharityFundingContract : submitPurchaseOrder(poNum) [UC-17 · PO Only]
  else Gate 2: Correction required
    FinancialApprover --> InstitutionRep : requestCorrections(reason) [UC-16]
  end
end

== PHASE 3: Physical Delivery Verification & Off-Chain Evidence SHA-256 Integrity Hashing [UC-18..UC-25] ==
loop Until Physical Delivery Accepted — Rule #3
  Supplier -> InstitutionRep : deliverSupplies(poNum) [UC-18]
  Supplier -> ApplicationBackend : fulfillDeliveryAndUploadDocs(reqId, invoice, deliveryNote) [UC-18]
  InstitutionRep -> ApplicationBackend : confirmPhysicalDelivery(reqId, deliveryAccepted) [UC-19]
  opt Delivery Discrepancy
    InstitutionRep --> Supplier : reportDeliveryDiscrepancy(reqId) [UC-20]
  end
end

loop Until Evidence Approved — Rule #3 & Rule #5
  InstitutionRep -> ApplicationBackend : submitEvidence(reqId, files) [UC-21]
  ApplicationBackend -> ApplicationBackend : storeAndHashEvidence(files) -> computeSha256() [UC-22]
  ApplicationBackend ->> BlockchainGateway : anchorEvidenceHash(evId, sha256) [UC-22]
  BlockchainGateway -> CharityFundingContract : anchorEvidenceAndVerify(evId, sha256) [UC-22, UC-24]
  FinancialApprover -> ApplicationBackend : reviewEvidence(evId) & verifyHashIntegrity(evId) [UC-23, UC-24]
  alt Evidence Approved
    ApplicationBackend -> ApplicationBackend : recordApprovalDecision(evId, APPROVED)
  else Evidence Correction required
    FinancialApprover --> InstitutionRep : requestEvidenceCorrections(reason) [UC-25]
  end
end

== PHASE 4: Payment Auth (Gate 3), Bank Payout, Parallel Settlement, Milestones & Read-Only Donor UI [UC-26..UC-29] ==
FinancialApprover -> ApplicationBackend : authorizePayment(reqId) [UC-26 · Gate 3]
ApplicationBackend -> DesignatedBank : executeTransfer(iban) / executeSupplierTransfer(iban, amt EGP) [UC-27]
DesignatedBank --> ApplicationBackend : transferResult(bankRef, status) [UC-27]

alt Transfer successful
  par F2 -> J2 · Branch A: Application Backend (Off-Chain Ledger & Audit)
    ApplicationBackend -> ApplicationBackend : executeAndReconcilePayout(reqId) & markPaid(amt) [UC-28, UC-29]
  else Branch B: Blockchain Network (Smart Contract)
    ApplicationBackend ->> BlockchainGateway : recordSettlementProof(reqId, bankRef) [UC-28]
    BlockchainGateway -> CharityFundingContract : recordSettlementProof(reqId, ref) [emit Event]
    opt Blockchain Anchor Failed
      BlockchainGateway -> BlockchainGateway : retryPendingAnchors() [preserve Paid; PENDING_RETRY]
    end
  end
else Transfer failed
  ApplicationBackend -> ApplicationBackend : logTransferFailure() [keep Committed; do NOT mark Paid]
end

InstitutionRep -> ApplicationBackend : updateMilestoneProgress(id, progress, evRefs) [UC-07]
ApplicationBackend ->> BlockchainGateway : anchorMilestoneProgress(cId, hash)
BlockchainGateway -> CharityFundingContract : anchorMilestoneProgress(cId, hash) [emit Event]
BlockchainGateway --> ApplicationBackend : readContractEvents() & processIndexedEvents()
Donor -> WebPortal : viewDashboard() / viewCampaignProgress() [UC-01, UC-06]
WebPortal -> ApplicationBackend : getIndexedUpdates(donorId)
ApplicationBackend --> Donor : displayReadOnlyDonorDashboard() [No Raw Hashes / No Direct Web3]
FinancialApprover -> ApplicationBackend : viewFinancialAndEvidenceAuditTrail() [UC-29]
@enduml
```
