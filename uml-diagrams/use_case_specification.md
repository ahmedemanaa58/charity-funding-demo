# Use Case Model & Specification — Final Clean Edition
**Charity Funding, Budget & Procurement Management System**  
*(6 External Actors · 3 Functional Modules · 29 Use Cases · Textbook UML 2.5 Semantics)*

> [!NOTE]
> Open the interactive vector diagram in [use_case_diagram.html](file:///C:/Users/DELL/.gemini/antigravity/brain/235a3672-074f-4c87-80c4-d2717383de7e/use_case_diagram.html) — every actor has a dedicated color-coded orthogonal bus rail, zero oval collisions, interactive actor isolation, **Copy PlantUML**, and **Export SVG (Thesis Print)**.

---

## 1. UML & Domain Errors Fixed (Compared to Earlier Drafts)

1. **Resolved PSP Confirmation `<<include>>` vs. `<<extend>>` Contradiction**:  
   In the 37-UC draft, recording a confirmed donation (`UC06`) was simultaneously *unconditionally included* by `UC03` and *conditionally extending* `UC05`. Now `UC-02` (`Make Campaign Donation`) unconditionally `<<include>>`s `UC-03` (`Process & Verify PSP Payment`), and `UC-04` (`Record Confirmed Donation`) conditionally `<<extend>>`s `UC-03` **only when `[Payment verified]`**.
2. **Added Financial Approver Segregation on Bank Settlement (`UC-05`)**:  
   Connected **Financial Approver** alongside **Designated Banking Institution** on `UC-05` (`Reconcile Incoming Bank Settlement`) so the Institution Representative cannot self-declare settled bank balances.
3. **Prevented Concurrent Budget Over-Allocation**:  
   Both `UC-08` (`Prepare & Propose Project Budget`) and `UC-10` (`Review & Approve Budget Proposal`) now `<<include>>` `UC-09` (`Validate Available Settled Funds`), mirroring the double-validation pattern on Purchase Requests (`UC-12` & `UC-15` → `UC-13`).
4. **Restored Full Supplier Participation & Chronology**:  
   Separated pre-PO **Submit Supplier Quotation (`UC-14`)**, PO handoff (**Issue Purchase Order `UC-17`** linked to both Institution Rep and Supplier), post-PO **Fulfill Delivery & Upload Invoice / Delivery Note (`UC-18`)**, and **Submit Supporting Evidence (`UC-21`)**.
5. **Preserved Conditional Paid Budget Update (`UC-28`)**:  
   `UC-28` (`Record Successful Settlement & Update Paid Budget`) conditionally `<<extend>>`s `UC-27` (`Execute Bank Transfer & Receive Result`) **only on `[Transfer successful]`**, guaranteeing the `Paid` balance never increments on a failed bank transfer.

---

## 2. Business Rules & System Boundaries
1. **Only settled funds are available for budgeting.** (`UC-05`, `UC-09`)
2. **Approved budgets do not automatically approve purchases.** (`UC-10` Gate 1 vs. `UC-15` Gate 2)
3. **Supplier payment requires accepted delivery, approved evidence, and financial authorization.** (`UC-19` → `UC-23` → `UC-26` → `UC-27` → `UC-28`)
4. **PSP payment confirmation and bank settlement are separate financial events.** (`UC-03`/`UC-04` vs. `UC-05`)
5. **Blockchain and the smart contract are internal technical components, not external actors.** (`UC-06`, `UC-22`, `UC-24`)

---

## 3. Actor Participation Matrix (6 External Actors)

| Actor | Role Type | Associated Use Cases |
|---|---|---|
| **Donor** | Primary | `UC-01`, `UC-02`, `UC-06` *(3 UCs)* |
| **Institution Representative** | Primary | `UC-07`, `UC-08`, `UC-12`, `UC-17`, `UC-19`, `UC-20`, `UC-21`, `UC-29` *(8 UCs)* |
| **Supplier** | Primary | `UC-14`, `UC-17`, `UC-18`, `UC-21` *(4 UCs)* |
| **Financial Approver** | Primary | `UC-05`, `UC-10`, `UC-11`, `UC-15`, `UC-16`, `UC-23`, `UC-25`, `UC-26`, `UC-29` *(9 UCs)* |
| **Payment Service Provider (PSP)** | `<<external system>>` | `UC-03` *(1 UC — processes payment & returns verified notification)* |
| **Designated Banking Institution** | `<<external system>>` | `UC-03`, `UC-05`, `UC-27` *(3 UCs — PSP payment clearing, incoming settlement & outgoing supplier transfer)* |

---

## 4. Complete Use Case Catalog (`UC-01` – `UC-29`)

| ID | Use Case | Module | Participating Actors | UML Relationships |
|---|---|---|---|---|
| **UC-01** | Browse Campaigns & View Public Details | 1 | Donor | — |
| **UC-02** | Make Campaign Donation (EGP) | 1 | Donor | `<<include>>` `UC-03` |
| **UC-03** | Process & Verify PSP Payment | 1 | PSP, Designated Bank | Included by `UC-02`; extended by `UC-04` |
| **UC-04** | Record Confirmed Donation | 1 | *(System)* | `<<extend>> [Payment verified]` → `UC-03` |
| **UC-05** | Reconcile Incoming Bank Settlement | 1 | Financial Approver, Designated Bank | Authorized interface or simulator (Rules #1 & #4) |
| **UC-06** | View Donation History & On-Chain Audit Proof | 1 | Donor | Internal blockchain audit proof (Rule #5) |
| **UC-07** | Manage Charity Campaigns & Funding Summary | 1 | Institution Rep | `<<extend>>` `UC-01` (Create, update, publish & summary) |
| **UC-08** | Prepare & Propose Project Budget | 2 | Institution Rep | `<<include>>` `UC-09` |
| **UC-09** | Validate Available Settled Funds | 2 | *(Internal Guard)* | Included by `UC-08` & `UC-10` (Rule #1) |
| **UC-10** | Review & Approve Budget Proposal | 2 | Financial Approver | **Gate 1** · `<<include>>` `UC-09` |
| **UC-11** | Request Budget Revision | 2 | Financial Approver | `<<extend>> [Revision required]` → `UC-10` |
| **UC-12** | Submit Purchase Request & Select Quotation | 2 | Institution Rep | `<<include>>` `UC-13` |
| **UC-13** | Validate Remaining Approved Budget | 2 | *(Internal Guard)* | Included by `UC-12` & `UC-15` |
| **UC-14** | Submit Supplier Quotation | 2 | Supplier | Pre-PO supplier pricing & quotation |
| **UC-15** | Review & Approve Purchase Request | 2 | Financial Approver | **Gate 2** · `<<include>>` `UC-13` (Rule #2) |
| **UC-16** | Request Purchase / Quotation Corrections | 2 | Financial Approver | `<<extend>> [Correction required]` → `UC-15` |
| **UC-17** | Issue Purchase Order (Commit Funds) | 2 | Institution Rep, Supplier | Available ↓ / Committed ↑ after Gate 2 |
| **UC-18** | Fulfill Delivery & Upload Invoice / Delivery Note | 2 | Supplier | Post-PO delivery & supplier docs |
| **UC-19** | Inspect & Confirm Physical Delivery | 2 | Institution Rep | Delivery-before-payment gate (Rule #3) |
| **UC-20** | Report Delivery Discrepancy | 2 | Institution Rep | `<<extend>> [Discrepancy]` → `UC-19` |
| **UC-21** | Submit Supporting Evidence | 3 | Institution Rep, Supplier | `<<include>>` `UC-22` |
| **UC-22** | Store Evidence & Record Integrity Hash | 3 | *(Internal Audit)* | `<<include>>` `UC-24`; off-chain files + internal SHA-256 hash (Rule #5) |
| **UC-23** | Review Submitted Evidence | 3 | Financial Approver | `<<include>>` `UC-24` |
| **UC-24** | Verify Evidence Integrity | 3 | *(Internal Audit)* | Recomputes off-chain hash vs. on-chain anchor |
| **UC-25** | Request Evidence Corrections | 3 | Financial Approver | `<<extend>> [Correction required]` → `UC-23` |
| **UC-26** | Authorize Supplier Payment | 3 | Financial Approver | **Gate 3** · `<<include>>` `UC-27` (Rule #3) |
| **UC-27** | Execute Bank Transfer & Receive Result | 3 | Designated Bank | Executes EGP bank payout & receives status |
| **UC-28** | Record Successful Settlement & Update Paid Budget | 3 | *(System)* | `<<extend>> [Transfer successful]` → `UC-27` |
| **UC-29** | View Financial & Evidence Audit Trail | 3 | Institution Rep, Financial Approver | End-to-end financial & evidence traceability view |

---

## 5. PlantUML Source (Copy for Draw.io / PlantUML / Overleaf)

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam shadowing false

actor "Donor" as Donor
actor "Institution\nRepresentative" as Rep
actor "Supplier" as Supplier
actor "Financial\nApprover" as Approver

actor "Payment Service\nProvider (PSP)" as PSP <<external system>>
actor "Designated Banking\nInstitution" as Bank <<external system>>

rectangle "CHARITY FUNDING, BUDGET & PROCUREMENT MANAGEMENT SYSTEM" {
  package "1. Campaign and Donation Management" {
    usecase "UC-01: Browse Campaigns &\nView Public Details" as UC01
    usecase "UC-02: Make Campaign\nDonation (EGP)" as UC02
    usecase "UC-03: Process & Verify\nPSP Payment" as UC03
    usecase "UC-04: Record Confirmed Donation" as UC04
    usecase "UC-05: Reconcile Incoming\nBank Settlement" as UC05
    usecase "UC-06: View Donation History\n& On-Chain Audit Proof" as UC06
    usecase "UC-07: Manage Charity Campaigns\n& Funding Summary" as UC07
  }

  package "2. Budget and Procurement Management" {
    usecase "UC-08: Prepare & Propose\nProject Budget" as UC08
    usecase "UC-09: Validate Available\nSettled Funds" as UC09
    usecase "UC-10: Review & Approve\nBudget Proposal" as UC10
    usecase "UC-11: Request Budget Revision" as UC11
    usecase "UC-12: Submit Purchase Request\n& Select Quotation" as UC12
    usecase "UC-13: Validate Remaining\nApproved Budget" as UC13
    usecase "UC-14: Submit Supplier Quotation" as UC14
    usecase "UC-15: Review & Approve\nPurchase Request" as UC15
    usecase "UC-16: Request Purchase /\nQuotation Corrections" as UC16
    usecase "UC-17: Issue Purchase Order\n(Commit Funds)" as UC17
    usecase "UC-18: Fulfill Delivery & Upload\nInvoice / Delivery Note" as UC18
    usecase "UC-19: Inspect & Confirm\nPhysical Delivery" as UC19
    usecase "UC-20: Report Delivery Discrepancy" as UC20
  }

  package "3. Evidence and Financial Settlement" {
    usecase "UC-21: Submit Supporting Evidence" as UC21
    usecase "UC-22: Store Evidence & Record\nIntegrity Hash" as UC22
    usecase "UC-23: Review Submitted Evidence" as UC23
    usecase "UC-24: Verify Evidence Integrity" as UC24
    usecase "UC-25: Request Evidence Corrections" as UC25
    usecase "UC-26: Authorize Supplier Payment" as UC26
    usecase "UC-27: Execute Bank Transfer\n& Receive Result" as UC27
    usecase "UC-28: Record Successful Settlement\n& Update Paid Budget" as UC28
    usecase "UC-29: View Financial &\nEvidence Audit Trail" as UC29
  }
}

Donor --> UC01
Donor --> UC02
Donor --> UC06

Rep --> UC07
Rep --> UC08
Rep --> UC12
Rep --> UC17
Rep --> UC19
Rep --> UC20
Rep --> UC21
Rep --> UC29

Supplier --> UC14
Supplier --> UC17
Supplier --> UC18
Supplier --> UC21

Approver --> UC05
Approver --> UC10
Approver --> UC11
Approver --> UC15
Approver --> UC16
Approver --> UC23
Approver --> UC25
Approver --> UC26
Approver --> UC29

UC03 --> PSP
UC03 --> Bank
UC05 --> Bank
UC27 --> Bank

UC02 ..> UC03 : <<include>>
UC04 ..> UC03 : <<extend>> [Payment verified]
UC07 ..> UC01 : <<extend>>
UC08 ..> UC09 : <<include>>
UC10 ..> UC09 : <<include>>
UC11 ..> UC10 : <<extend>> [Revision required]
UC12 ..> UC13 : <<include>>
UC15 ..> UC13 : <<include>>
UC16 ..> UC15 : <<extend>> [Correction required]
UC20 ..> UC19 : <<extend>> [Discrepancy]
UC21 ..> UC22 : <<include>>
UC22 ..> UC24 : <<include>>
UC23 ..> UC24 : <<include>>
UC25 ..> UC23 : <<extend>> [Correction required]
UC26 ..> UC27 : <<include>>
UC28 ..> UC27 : <<extend>> [Transfer successful]

note bottom of UC05
  Keep this bank interaction only when
  settlement data is received through
  an authorized bank interface or
  a clearly identified simulator.
end note
@enduml
```
