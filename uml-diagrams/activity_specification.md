# UML 2.5 Activity Diagram Specification (v3)
**Charity Funding, Budget & Procurement Management System**  
*(8 Swimlanes · Separate Application Backend & Smart Contract · Corrected UC-17 · Event-Indexed Read-Only Donor Dashboard)*

> [!NOTE]
> The Use Case Diagram (`UC-01` – `UC-29`) was **not** modified and no new use cases were introduced. All Activity Diagram files have been updated in sync:
> - **Vector PDF (Print-Ready)**: [charity_activity_diagram.pdf](file:///C:/Users/DELL/.gemini/antigravity/brain/235a3672-074f-4c87-80c4-d2717383de7e/charity_activity_diagram.pdf)
> - **Standalone Vector SVG**: [charity_activity_diagram.svg](file:///C:/Users/DELL/.gemini/antigravity/brain/235a3672-074f-4c87-80c4-d2717383de7e/charity_activity_diagram.svg)
> - **Interactive Viewer**: [activity_diagram.html](file:///C:/Users/DELL/.gemini/antigravity/brain/235a3672-074f-4c87-80c4-d2717383de7e/activity_diagram.html)

---

## 1. Swimlane Separation (8 Lanes)
1. **Donor** — Browses campaigns, submits EGP donations (`UC-01`, `UC-02`), and views personal donation history & campaign milestone progress (`UC-06`).
2. **PSP (Payment Gateway)** — Processes donor payment rail and sends signed payment confirmation webhook (`UC-03`).
3. **Application Backend** — Owns authentication/RBAC, database records, validation guards (`UC-09`, `UC-13`), private off-chain document storage (`UC-22`), 4-state financial ledger management, milestone timestamps/evidence references, API serving, and calling the Smart Contract when anchoring is required.
4. **Blockchain Network (Smart Contract)** — Stores cryptographic hashes, donation/budget/PO/settlement/milestone proofs, on-chain state updates, and emits audit events. **Zero sensitive documents or personal data are stored on-chain.**
5. **Institution Representative** — Publishes campaigns (`UC-07`), proposes budgets (`UC-08`), selects quotations & submits PRs (`UC-12`), issues POs (`UC-17`), confirms/rejects physical delivery (`UC-19`, `UC-20`), submits supporting evidence (`UC-21`), and updates campaign milestone progress (`UC-07`).
6. **Supplier (Pre-Approved)** — Submits quotations (`UC-14`), fulfills physical deliveries, and uploads invoices & delivery notes (`UC-18`).
7. **Financial Approver** — Reconciles bank settlements (`UC-05`), enforces **Gate 1 (Budget Approval)**, **Gate 2 (Purchase Approval)**, **Evidence Review**, and **Gate 3 (Payment Authorization)** (`UC-26`), and views audit trails (`UC-29`).
8. **Designated Banking Institution** — Clears incoming EGP donations into the institution account (`UC-03`/`UC-05`) and executes authorized outgoing supplier bank transfers (`UC-27`).

---

## 2. Parallel Fork/Join Synchronization & Failure Resilience

| Phase | Fork / Join | Branch A — Application Backend (Off-Chain) | Branch B — Blockchain Network (On-Chain) | Blockchain Failure Handling |
|---|---|---|---|---|
| **Phase 1: Donation Confirmation** | `F1` → `J1` | Store confirmed donation details in DB & update donation record (`UC-04`) | Record donation proof on-chain & emit event (`UC-04`, `UC-06`) | Preserves confirmed donation in DB, marks anchor pending & queues async retry — **never treated as payment failure** |
| **Phase 4: Supplier Settlement** | `F2` → `J2` | Update financial ledger (`Committed → Paid`), update retrievable audit trail & history (`UC-28`, `UC-29`) | Record settlement proof, update on-chain state & emit settlement event (`UC-28`) | Preserves successful bank settlement (`Paid`), marks blockchain anchoring pending until retry succeeds |

---

## 3. Corrected UC-17 & Read-Only Donor Visibility Pipeline
- **Corrected `UC-17` (Purchase Order)**: **Institution Representative** retains `Issue Purchase Order to Supplier [UC-17]`; **Application Backend** handles off-chain 4-state allocation (`Available → Committed`) and notification; **Blockchain Network (Smart Contract)** executes **`Submit Purchase Order [UC-17]`** cleanly without budget-commitment or notification logic.
- **Event-Indexed Read-Only Donor Dashboard**:
  1. **Blockchain Network (Smart Contract)** emits structured on-chain events after successful donation (`A05B`), settlement (`A30B`), and milestone (`A33`) updates.
  2. **Application Backend** reads and indexes these emitted events and updates platform records (`A05C` in Phase 1, `A34` in Phase 4).
  3. **Donor** retrieves and views human-readable updates on the **Read-Only Donor Dashboard** (`A05D`, `A35`): verified donation records, campaign & milestone progress, and relevant supplier settlement status—with zero direct blockchain access and no raw hashes or internal contract details exposed on the normal dashboard.

---

## 4. PlantUML Swimlane Activity Source (v2)

```plantuml
@startuml
skinparam shadowing false

|Institution Representative|
start
:Create & Publish Charity Campaign [UC-07];

|Donor|
:Browse Campaigns & Submit Donation (EGP) [UC-01, UC-02];

|PSP (Payment Gateway)|
:Process Payment & Send Signed Callback [UC-03];

|Application Backend|
:Verify PSP Signature & Payment Status [UC-03];
if (Payment Verified?) then (No / Failed)
  |PSP (Payment Gateway)|
  :Log Failure & Notify Donor;
  |Donor|
  end
else (Yes)
  |Application Backend|
  fork
    :Store Confirmed Donation in DB & Update Record [UC-04];
  fork again
    |Blockchain Network (Smart Contract)|
    :Record Donation Proof On-Chain & Emit Event [UC-04, UC-06];
    if (Anchored?) then (Failed)
      :Preserve Confirmed Donation, Mark Anchor Pending & Queue Retry;
    else (Yes)
    endif
  end fork
endif

|Designated Banking Inst.|
:Clear Funds into Institution EGP Account;

|Financial Approver|
:Reconcile Incoming Bank Settlement [UC-05];

|Application Backend|
:Credit Settled Pool (Budget-Eligible Funds) [UC-05 · Rule #1];

repeat
  |Institution Representative|
  :Prepare & Propose Project Budget [UC-08];
  |Application Backend|
  :Validate Available Settled Funds [UC-09];
  if (Settled Funds Sufficient?) then (Yes)
    |Financial Approver|
    :Review Budget & Re-Validate Settled Funds [UC-09, UC-10];
    if (Approve Budget? [Gate 1]) then (Approved)
      |Application Backend|
      :Activate Budget in DB (Allocated & Available) [UC-10];
      |Blockchain Network (Smart Contract)|
      :Anchor Budget Approval Hash & Emit Event [UC-10];
      break
    else (Revision Required)
      |Financial Approver|
      :Request Budget Revision [UC-11];
    endif
  else (No)
  endif
repeat while (Budget Approved?) is (No)

|Supplier (Pre-Approved)|
:Submit Supplier Quotation [UC-14];

repeat
  |Institution Representative|
  :Select Quotation & Submit Purchase Request [UC-12];
  |Application Backend|
  :Validate Remaining Approved Budget [UC-13];
  if (Within Budget?) then (Yes)
    |Financial Approver|
    :Review Purchase Request & Re-Validate Budget [UC-13, UC-15];
    if (Approve Purchase? [Gate 2]) then (Approved)
      |Institution Representative|
      :Issue Purchase Order to Supplier [UC-17];
      |Application Backend|
      :Update Ledger Allocation (Available -> Committed);
      |Blockchain Network (Smart Contract)|
      :Submit Purchase Order [UC-17];
      break
    else (Correction Required)
      |Financial Approver|
      :Request PR / Quotation Corrections [UC-16];
    endif
  else (No)
  endif
repeat while (Purchase Approved?) is (No)

repeat
  |Supplier (Pre-Approved)|
  :Deliver Supplies & Upload Invoice / Delivery Note [UC-18];
  |Institution Representative|
  :Inspect & Confirm Physical Delivery [UC-19];
  if (Delivery Accepted?) then (Accepted)
    break
  else (Discrepancy)
    :Report Delivery Discrepancy [UC-20];
  endif
repeat while (Delivery Accepted?) is (No)

repeat
  |Institution Representative|
  :Submit Supporting Evidence Package [UC-21];
  |Application Backend|
  :Store Original Docs Off-Chain & Compute SHA-256 Hash [UC-22];
  |Blockchain Network (Smart Contract)|
  :Anchor Evidence Hash & Verify Integrity On-Chain [UC-22, UC-24];
  |Financial Approver|
  :Review Evidence & Verify Hash Integrity [UC-23, UC-24];
  if (Evidence Approved?) then (Approved)
    break
  else (Correction Required)
    :Request Evidence Corrections [UC-25];
  endif
repeat while (Evidence Approved?) is (No)

|Financial Approver|
:Authorize Supplier Payment [UC-26 · Gate 3];

|Designated Banking Inst.|
:Execute EGP Transfer & Return Result [UC-27];

|Application Backend|
if (Transfer Successful?) then (Failed)
  :Log Failure (Keep Committed; Do Not Mark Paid);
  end
else (Successful)
  fork
    :Update Financial Ledger (Committed -> Paid) & Audit Trail [UC-28, UC-29];
  fork again
    |Blockchain Network (Smart Contract)|
    :Record Settlement Proof, Update On-Chain State & Emit Event [UC-28];
    if (Anchored?) then (Failed)
      :Preserve Bank Settlement & Mark Anchor Pending (Retry);
    else (Yes)
    endif
  end fork
endif

|Institution Representative|
:Update Campaign Milestone Progress [UC-07];

|Application Backend|
:Record Milestone, Timestamp & Off-Chain Evidence Refs;

|Blockchain Network (Smart Contract)|
:Anchor Milestone Hash & Emit On-Chain Update Events;

|Application Backend|
:Read & Index Blockchain Events & Update Platform Records;

|Donor|
:View Donor Dashboard: Verified Donations, Milestones & Settlement Status (Read-Only) [UC-01, UC-06];
stop
@enduml
```
