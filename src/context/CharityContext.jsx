import React, { createContext, useContext, useState, useMemo, useCallback, useRef } from 'react';
import { INITIAL_STATE, PREAPPROVED_SUPPLIERS } from '../data/initialData';

const CharityContext = createContext(null);

// Statuses whose approvedAmount is currently held in Committed (NEVER double-counted with PAID)
const COMMITTED_STATUSES = new Set([
  'PO_ISSUED',
  'DELIVERED_PENDING_INSPECTION',
  'DELIVERY_CONFIRMED',
  'DISCREPANCY',
  'EVIDENCE_SUBMITTED'
]);

function formatTimestamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())} EET`;
}

// Deterministic 64-hex mock SHA-256 generator (synchronous, zero external deps)
function generateMockSha256(seedText) {
  let h1 = 0xdeadbeef ^ seedText.length;
  let h2 = 0x41c6ce57 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    const ch = seedText.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const chunks = [];
  for (let round = 0; round < 8; round++) {
    h1 = Math.imul(h1 ^ (h1 >>> 16) ^ (round * 0x9e3779b9), 2246822507);
    h2 = Math.imul(h2 ^ (h2 >>> 13) ^ (round * 0x85ebca6b), 3266489909);
    const val = ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0');
    chunks.push(val);
  }
  return chunks.join('');
}

function generateMockTxHash(seedText) {
  return '0x' + generateMockSha256('TX:' + seedText + ':' + Date.now());
}

export function formatEGP(amount) {
  const num = Number(amount || 0);
  return `${num.toLocaleString('en-EG')} EGP`;
}

export function CharityProvider({ children }) {
  const [role, setRole] = useState('donor');
  const [campaign, setCampaign] = useState(() => structuredClone(INITIAL_STATE.campaign));
  const [donations, setDonations] = useState(() => structuredClone(INITIAL_STATE.donations));
  const [budgets, setBudgets] = useState(() => structuredClone(INITIAL_STATE.budgets));
  const [purchaseRequests, setPurchaseRequests] = useState(() => structuredClone(INITIAL_STATE.purchaseRequests));
  const [auditTrail, setAuditTrail] = useState(() => structuredClone(INITIAL_STATE.auditTrail));
  const blockRef = useRef(1843012);
  const auditSeqRef = useRef(1006);
  const [activeProof, setActiveProof] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, title, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const nextBlock = useCallback(() => {
    blockRef.current += Math.floor(Math.random() * 4) + 1;
    return blockRef.current;
  }, []);

  const appendAudit = useCallback((entry) => {
    auditSeqRef.current += 1;
    const id = `AUD-${auditSeqRef.current}`;
    setAuditTrail((prev) => [
      {
        id,
        timestamp: formatTimestamp(),
        ...entry
      },
      ...prev
    ]);
  }, []);

  // =========================================================================
  // 4-STATE FINANCIAL LEDGER COMPUTATION (STRICTLY ZERO DOUBLE-COUNTING)
  // =========================================================================
  const ledger = useMemo(() => {
    const pspRaised = donations
      .filter((d) => d.pspVerified)
      .reduce((sum, d) => sum + d.amount, 0);

    const settledPool = donations
      .filter((d) => d.bankSettled)
      .reduce((sum, d) => sum + d.amount, 0);

    const pendingSettlementDonations = donations.filter((d) => d.pspVerified && !d.bankSettled);
    const pendingSettlementAmount = pendingSettlementDonations.reduce((sum, d) => sum + d.amount, 0);

    const allocated = budgets
      .filter((b) => b.status === 'APPROVED')
      .reduce((sum, b) => sum + b.allocatedAmount, 0);

    const committed = purchaseRequests
      .filter((pr) => COMMITTED_STATUSES.has(pr.status))
      .reduce((sum, pr) => sum + (pr.approvedAmount || 0), 0);

    const paid = purchaseRequests
      .filter((pr) => pr.status === 'PAID')
      .reduce((sum, pr) => sum + (pr.approvedAmount || 0), 0);

    const available = allocated - committed - paid;
    const unallocatedSettled = settledPool - allocated;

    // Per-budget exact 4-state breakdown
    const budgetBreakdown = {};
    budgets.forEach((b) => {
      const linked = purchaseRequests.filter((pr) => pr.budgetId === b.id);
      const bCommitted = linked
        .filter((pr) => COMMITTED_STATUSES.has(pr.status))
        .reduce((s, pr) => s + (pr.approvedAmount || 0), 0);
      const bPaid = linked
        .filter((pr) => pr.status === 'PAID')
        .reduce((s, pr) => s + (pr.approvedAmount || 0), 0);
      const bPendingPo = linked
        .filter((pr) => pr.status === 'PR_APPROVED')
        .reduce((s, pr) => s + (pr.approvedAmount || 0), 0);
      const bAvailable = b.status === 'APPROVED' ? b.allocatedAmount - bCommitted - bPaid : 0;
      const bRemainingForGate2 = Math.max(0, bAvailable - bPendingPo);
      budgetBreakdown[b.id] = {
        allocated: b.status === 'APPROVED' ? b.allocatedAmount : 0,
        committed: bCommitted,
        paid: bPaid,
        available: bAvailable,
        pendingPoApproved: bPendingPo,
        remainingForGate2: bRemainingForGate2
      };
    });

    return {
      pspRaised,
      settledPool,
      pendingSettlementCount: pendingSettlementDonations.length,
      pendingSettlementAmount,
      allocated,
      committed,
      paid,
      available,
      unallocatedSettled,
      budgetBreakdown
    };
  }, [donations, budgets, purchaseRequests]);

  // =========================================================================
  // ROLE 1: DONOR ACTIONS (UC-01, UC-02, UC-03, UC-04, UC-06)
  // =========================================================================
  const makeDonation = useCallback(
    ({ donorName, donorIban, amount }) => {
      const numericAmount = Number(amount);
      if (!donorName.trim() || !donorIban.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
        addToast('error', 'Invalid Donation Details', 'Enter donor name, bank account IBAN, and a valid EGP amount.');
        return false;
      }

      const id = `DON-2026-${String(donations.length + 1).padStart(3, '0')}`;
      const pspRef = `PSP-PAY-${Math.floor(100000 + Math.random() * 899999)}`;
      const ts = formatTimestamp();
      const sha256Hash = generateMockSha256(`${id}|${donorIban}|${numericAmount}|${pspRef}`);
      const txHash = generateMockTxHash(id);
      const blockNumber = nextBlock();

      const proof = {
        eventType: 'DonationVerifiedEvent',
        txHash,
        blockNumber,
        bankRef: 'Pending CBE Bank Settlement',
        sha256Hash,
        anchorStatus: 'ANCHORED',
        timestamp: ts
      };

      const newDonation = {
        id,
        donorName: donorName.trim(),
        donorIban: donorIban.trim().toUpperCase(),
        amount: numericAmount,
        pspTransactionRef: pspRef,
        pspVerified: true,
        bankSettled: false, // Rule #4: PSP confirmation != Bank Settlement
        bankRef: null,
        donatedAt: ts,
        settledAt: null,
        proof
      };

      setDonations((prev) => [newDonation, ...prev]);
      appendAudit({
        eventType: 'DonationVerifiedEvent',
        reference: `${id} (${formatEGP(numericAmount)})`,
        actor: 'ApplicationBackend / PSP',
        anchorStatus: 'ANCHORED',
        txHash,
        blockNumber,
        bankRef: 'Pending CBE Bank Settlement',
        sha256Hash
      });

      addToast(
        'success',
        'PSP Payment Verified & Anchored On-Chain',
        `${formatEGP(numericAmount)} verified via PSP (${pspRef}). Click "Simulate Bank Settlement" in the navbar to reconcile into the CBE Settled Pool.`
      );
      return true;
    },
    [donations.length, nextBlock, appendAudit, addToast]
  );

  // =========================================================================
  // NAVBAR DEMO HELPER: SIMULATE CBE BANK SETTLEMENT (UC-05 · Rules #1 & #4)
  // =========================================================================
  const simulateBankSettlement = useCallback(() => {
    const unsettled = donations.filter((d) => d.pspVerified && !d.bankSettled);
    if (unsettled.length === 0) {
      addToast('info', 'No Pending PSP Settlements', 'All PSP-verified donations have already settled into the CBE Settled Pool.');
      return;
    }

    const totalNewlySettled = unsettled.reduce((sum, d) => sum + d.amount, 0);
    const ts = formatTimestamp();
    const batchRef = `CBE-IN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 8999)}`;

    setDonations((prev) =>
      prev.map((d) => {
        if (d.pspVerified && !d.bankSettled) {
          return {
            ...d,
            bankSettled: true,
            bankRef: batchRef,
            settledAt: ts,
            proof: {
              ...d.proof,
              bankRef: batchRef
            }
          };
        }
        return d;
      })
    );

    const txHash = generateMockTxHash(`SETTLE-${batchRef}`);
    const sha256Hash = generateMockSha256(`${batchRef}|${totalNewlySettled}`);
    const blockNumber = nextBlock();

    appendAudit({
      eventType: 'BankSettlementReconciled',
      reference: `${batchRef} (+${formatEGP(totalNewlySettled)} · ${unsettled.length} tx)`,
      actor: 'FinancialApprover / DesignatedBank',
      anchorStatus: 'ANCHORED',
      txHash,
      blockNumber,
      bankRef: batchRef,
      sha256Hash
    });

    addToast(
      'success',
      'CBE Bank Settlement Reconciled (UC-05)',
      `${formatEGP(totalNewlySettled)} cleared into the charity IBAN (${batchRef}) and added to the Settled Pool.`
    );
  }, [donations, nextBlock, appendAudit, addToast]);

  // =========================================================================
  // ROLE 2: INSTITUTION REPRESENTATIVE ACTIONS (UC-07, 08, 12, 17, 19, 20, 21)
  // =========================================================================
  const proposeBudget = useCallback(
    ({ title, category, milestoneId, amount }) => {
      const numericAmount = Number(amount);
      if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
        addToast('error', 'Invalid Budget Proposal', 'Enter a budget title and a positive EGP amount.');
        return false;
      }

      // BUSINESS RULE #1: Strictly capped by remaining unallocated Settled Pool
      if (numericAmount > ledger.unallocatedSettled) {
        addToast(
          'error',
          'Blocked · Business Rule #1 (UC-09)',
          `Cannot propose ${formatEGP(numericAmount)}: exceeds remaining unallocated Settled Pool (${formatEGP(ledger.unallocatedSettled)} of ${formatEGP(ledger.settledPool)} settled). Settle pending PSP funds first.`
        );
        return false;
      }

      const id = `BDG-2026-${String(budgets.length + 1).padStart(2, '0')}`;
      const newBudget = {
        id,
        title: title.trim(),
        category: category || 'Operations & Essential Supplies',
        milestoneId: milestoneId || 'MS-04',
        allocatedAmount: numericAmount,
        status: 'PROPOSED',
        proposedAt: formatTimestamp(),
        reviewedAt: null,
        approverComments: '',
        proof: null
      };

      setBudgets((prev) => [newBudget, ...prev]);
      addToast('success', 'Budget Proposed (UC-08)', `${id} (${formatEGP(numericAmount)}) submitted to Financial Approver for Gate 1 review.`);
      return true;
    },
    [ledger.unallocatedSettled, ledger.settledPool, budgets.length, addToast]
  );

  const resubmitRevisedBudget = useCallback(
    (budgetId, newAmount) => {
      const numericAmount = Number(newAmount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        addToast('error', 'Invalid Revised Amount', 'Enter a positive revised EGP amount.');
        return false;
      }
      if (numericAmount > ledger.unallocatedSettled) {
        addToast(
          'error',
          'Blocked · Business Rule #1 (UC-09)',
          `Revised budget (${formatEGP(numericAmount)}) exceeds remaining unallocated Settled Pool (${formatEGP(ledger.unallocatedSettled)}).`
        );
        return false;
      }

      setBudgets((prev) =>
        prev.map((b) =>
          b.id === budgetId
            ? { ...b, allocatedAmount: numericAmount, status: 'PROPOSED', proposedAt: formatTimestamp() }
            : b
        )
      );
      addToast('success', 'Budget Resubmitted', `${budgetId} revised to ${formatEGP(numericAmount)} and returned to Gate 1.`);
      return true;
    },
    [ledger.unallocatedSettled, addToast]
  );

  const createPurchaseRequest = useCallback(
    ({ budgetId, milestoneId, title, estimatedAmount }) => {
      const numericEstimate = Number(estimatedAmount);
      const budget = budgets.find((b) => b.id === budgetId && b.status === 'APPROVED');
      if (!budget) {
        addToast('error', 'Approved Budget Required', 'Purchase Requests must link to a Gate-1-approved project budget.');
        return false;
      }
      if (!title.trim() || !Number.isFinite(numericEstimate) || numericEstimate <= 0) {
        addToast('error', 'Invalid Purchase Request', 'Enter an item description and valid estimated EGP amount.');
        return false;
      }

      const bInfo = ledger.budgetBreakdown[budgetId];
      if (numericEstimate > bInfo.remainingForGate2) {
        addToast(
          'error',
          'Blocked · Budget Guard (UC-13)',
          `Estimated amount (${formatEGP(numericEstimate)}) exceeds remaining available balance (${formatEGP(bInfo.remainingForGate2)}) in ${budgetId}.`
        );
        return false;
      }

      const id = `PR-2026-${String(purchaseRequests.length + 1).padStart(3, '0')}`;
      const newPr = {
        id,
        poNumber: null,
        budgetId,
        milestoneId: milestoneId || budget.milestoneId,
        title: title.trim(),
        estimatedAmount: numericEstimate,
        quotedAmount: null,
        approvedAmount: null,
        supplierId: null,
        supplierName: null,
        supplierIban: null,
        status: 'OPEN_FOR_QUOTES',
        deliveryConfirmed: false,
        discrepancyNote: '',
        approverComments: '',
        invoiceFile: null,
        deliveryNoteFile: null,
        evidenceHash: null,
        evidenceVerified: false,
        bankRef: null,
        paidAt: null,
        proof: null
      };

      setPurchaseRequests((prev) => [newPr, ...prev]);
      addToast('success', 'Purchase Request Opened (UC-12)', `${id} published to pre-approved suppliers for quotation.`);
      return true;
    },
    [budgets, ledger.budgetBreakdown, purchaseRequests.length, addToast]
  );

  // UC-17: Issue Purchase Order after Gate 2 approval (Available -> Committed off-chain + Submit PO on-chain)
  const issuePurchaseOrder = useCallback(
    (prId) => {
      const pr = purchaseRequests.find((p) => p.id === prId);
      if (!pr || pr.status !== 'PR_APPROVED') {
        addToast('error', 'Cannot Issue PO', 'Purchase Request must pass Gate 2 approval first.');
        return;
      }

      const poNumber = `PO-2026-${String(purchaseRequests.filter((p) => p.poNumber).length + 1).padStart(3, '0')}`;
      const ts = formatTimestamp();
      const txHash = generateMockTxHash(poNumber);
      const sha256Hash = generateMockSha256(`${poNumber}|${pr.supplierId}|${pr.approvedAmount}`);
      const blockNumber = nextBlock();

      const proof = {
        eventType: 'PurchaseOrderSubmittedEvent',
        txHash,
        blockNumber,
        bankRef: 'Committed Off-Chain (Awaiting Delivery)',
        sha256Hash,
        anchorStatus: 'ANCHORED',
        timestamp: ts
      };

      setPurchaseRequests((prev) =>
        prev.map((p) => (p.id === prId ? { ...p, poNumber, status: 'PO_ISSUED', proof } : p))
      );

      appendAudit({
        eventType: 'PurchaseOrderSubmittedEvent',
        reference: `${poNumber} (${formatEGP(pr.approvedAmount)} · ${pr.supplierName})`,
        actor: 'InstitutionRep / SmartContract [UC-17]',
        anchorStatus: 'ANCHORED',
        txHash,
        blockNumber,
        bankRef: 'Committed Off-Chain (Available -> Committed)',
        sha256Hash
      });

      addToast(
        'success',
        'Purchase Order Issued (UC-17)',
        `${poNumber} sent to ${pr.supplierName}. ${formatEGP(pr.approvedAmount)} moved from Available -> Committed in the off-chain ledger and PO submitted on-chain.`
      );
    },
    [purchaseRequests, nextBlock, appendAudit, addToast]
  );

  const confirmPhysicalDelivery = useCallback(
    (prId) => {
      const pr = purchaseRequests.find((p) => p.id === prId);
      if (!pr || pr.status !== 'DELIVERED_PENDING_INSPECTION') {
        addToast('error', 'Delivery Not Ready', 'Supplier must mark the PO delivered and upload invoice/delivery note first.');
        return;
      }

      const ts = formatTimestamp();
      const txHash = generateMockTxHash(`EVID-${pr.poNumber}`);
      const blockNumber = nextBlock();

      const proof = {
        eventType: 'EvidenceAnchoredEvent',
        txHash,
        blockNumber,
        bankRef: 'Awaiting Gate 3 Bank Transfer',
        sha256Hash: pr.evidenceHash,
        anchorStatus: 'ANCHORED',
        timestamp: ts
      };

      setPurchaseRequests((prev) =>
        prev.map((p) =>
          p.id === prId
            ? {
                ...p,
                deliveryConfirmed: true,
                discrepancyNote: '',
                status: 'EVIDENCE_SUBMITTED',
                proof
              }
            : p
        )
      );

      appendAudit({
        eventType: 'EvidenceAnchoredEvent',
        reference: `${pr.poNumber} (${pr.invoiceFile} + Physical Inspection)`,
        actor: 'InstitutionRep / SmartContract [UC-19, UC-21, UC-22]',
        anchorStatus: 'ANCHORED',
        txHash,
        blockNumber,
        bankRef: 'Awaiting Gate 3 Payment Authorization',
        sha256Hash: pr.evidenceHash
      });

      addToast(
        'success',
        'Delivery Confirmed & Evidence Anchored (UC-19, UC-22)',
        `${pr.poNumber} passed physical inspection. SHA-256 evidence hash anchored on-chain and forwarded to Gate 3.`
      );
    },
    [purchaseRequests, nextBlock, appendAudit, addToast]
  );

  const reportDeliveryDiscrepancy = useCallback(
    (prId, reason) => {
      const note = (reason || '').trim() || 'Quantity or specification mismatch found during physical inspection.';
      setPurchaseRequests((prev) =>
        prev.map((p) =>
          p.id === prId
            ? { ...p, deliveryConfirmed: false, status: 'DISCREPANCY', discrepancyNote: note }
            : p
        )
      );

      addToast(
        'warning',
        'Delivery Discrepancy Reported (UC-20)',
        `Order flagged DISCREPANCY ("${note}"). Supplier payment is strictly blocked until resolved and re-delivered.`
      );
    },
    [addToast]
  );

  const updateMilestoneProgress = useCallback(
    (milestoneId, newPct) => {
      const pct = Math.max(0, Math.min(100, Number(newPct)));
      const status = pct === 100 ? 'COMPLETED' : pct > 0 ? 'IN_PROGRESS' : 'PLANNED';
      const ts = formatTimestamp();
      const target = campaign.milestones.find((m) => m.id === milestoneId);

      setCampaign((prev) => ({
        ...prev,
        milestones: prev.milestones.map((m) =>
          m.id === milestoneId ? { ...m, progressPct: pct, status, updatedAt: ts } : m
        )
      }));

      const sha256Hash = generateMockSha256(`${milestoneId}|${pct}|${ts}`);
      const txHash = generateMockTxHash(`MS-${milestoneId}-${pct}`);
      const blockNumber = nextBlock();

      appendAudit({
        eventType: 'MilestoneUpdatedEvent',
        reference: `${milestoneId}: ${target ? target.title : ''} (${pct}%)`,
        actor: 'InstitutionRep / SmartContract [UC-07]',
        anchorStatus: 'ANCHORED',
        txHash,
        blockNumber,
        bankRef: `Milestone ${status}`,
        sha256Hash
      });

      addToast('success', 'Milestone Updated & Indexed', `Milestone progress updated to ${pct}% and synced to the read-only Donor Dashboard.`);
    },
    [campaign.milestones, nextBlock, appendAudit, addToast]
  );

  // =========================================================================
  // ROLE 3: FINANCIAL APPROVER ACTIONS (Gates 1, 2, 3 & Audit Retry)
  // =========================================================================
  const approveBudgetGate1 = useCallback(
    (budgetId) => {
      const budget = budgets.find((b) => b.id === budgetId);
      if (!budget || budget.status !== 'PROPOSED') return;

      // Double validation of Settled Pool at Gate 1 (UC-09 included in UC-10)
      if (budget.allocatedAmount > ledger.unallocatedSettled) {
        addToast(
          'error',
          'Blocked · Gate 1 Settled Funds Check (UC-09)',
          `Cannot approve ${formatEGP(budget.allocatedAmount)}: only ${formatEGP(ledger.unallocatedSettled)} unallocated Settled Pool remains.`
        );
        return;
      }

      const ts = formatTimestamp();
      const txHash = generateMockTxHash(`BDG-${budgetId}`);
      const sha256Hash = generateMockSha256(`${budgetId}|${budget.allocatedAmount}|APPROVED`);
      const blockNumber = nextBlock();
      const proof = {
        eventType: 'BudgetApprovedEvent',
        txHash,
        blockNumber,
        bankRef: `POOL-CAP-${budget.allocatedAmount}-EGP`,
        sha256Hash,
        anchorStatus: 'ANCHORED',
        timestamp: ts
      };

      setBudgets((prev) =>
        prev.map((b) =>
          b.id === budgetId
            ? {
                ...b,
                status: 'APPROVED',
                reviewedAt: ts,
                approverComments: 'Validated against CBE Settled Pool. Activated under Gate 1.',
                proof
              }
            : b
        )
      );

      appendAudit({
        eventType: 'BudgetApprovedEvent',
        reference: `${budgetId} (${formatEGP(budget.allocatedAmount)} Cap)`,
        actor: 'FinancialApprover (Gate 1 · UC-10)',
        anchorStatus: 'ANCHORED',
        txHash,
        blockNumber,
        bankRef: `POOL-CAP-${budget.allocatedAmount}-EGP`,
        sha256Hash
      });

      addToast('success', 'Gate 1 Approved (UC-10)', `${budgetId} (${formatEGP(budget.allocatedAmount)}) activated in Allocated & Available ledger.`);
    },
    [budgets, ledger.unallocatedSettled, nextBlock, appendAudit, addToast]
  );

  const requestBudgetRevision = useCallback(
    (budgetId, reason) => {
      const comment = (reason || '').trim() || 'Please reduce scope or align with Q2 priority items.';
      setBudgets((prev) =>
        prev.map((b) =>
          b.id === budgetId
            ? { ...b, status: 'REVISION_REQUIRED', reviewedAt: formatTimestamp(), approverComments: comment }
            : b
        )
      );
      addToast('warning', 'Budget Revision Requested (UC-11)', `${budgetId} returned to Institution Rep for revision.`);
    },
    [addToast]
  );

  const approvePurchaseGate2 = useCallback(
    (prId) => {
      const pr = purchaseRequests.find((p) => p.id === prId);
      if (!pr || pr.status !== 'QUOTED') return;

      const bInfo = ledger.budgetBreakdown[pr.budgetId];
      // BUSINESS RULE #2: Cannot approve quotation exceeding remaining approved budget
      if (!bInfo || pr.quotedAmount > bInfo.remainingForGate2) {
        addToast(
          'error',
          'Blocked · Business Rule #2 (UC-13 / Gate 2)',
          `Cannot approve quotation of ${formatEGP(pr.quotedAmount)}: exceeds remaining approved budget (${formatEGP(bInfo ? bInfo.remainingForGate2 : 0)}) in ${pr.budgetId}.`
        );
        return;
      }

      setPurchaseRequests((prev) =>
        prev.map((p) =>
          p.id === prId
            ? {
                ...p,
                approvedAmount: p.quotedAmount,
                status: 'PR_APPROVED',
                approverComments: `Gate 2 approved (${formatEGP(p.quotedAmount)} within remaining ${p.budgetId} cap). Ready for PO issuance.`
              }
            : p
        )
      );

      addToast(
        'success',
        'Gate 2 Approved (UC-15)',
        `${pr.id} approved for ${formatEGP(pr.quotedAmount)}. Institution Rep can now issue the Purchase Order (UC-17).`
      );
    },
    [purchaseRequests, ledger.budgetBreakdown, addToast]
  );

  const requestPurchaseCorrection = useCallback(
    (prId, reason) => {
      const comment = (reason || '').trim() || 'Quotation exceeds acceptable pricing; obtain revised supplier quote.';
      setPurchaseRequests((prev) =>
        prev.map((p) =>
          p.id === prId
            ? { ...p, status: 'CORRECTION_REQUIRED', approverComments: comment }
            : p
        )
      );
      addToast('warning', 'Correction Requested (UC-16)', `${prId} returned for revised supplier quotation.`);
    },
    [addToast]
  );

  // Gate 3: Evidence Review + Bank Payout Authorization (Committed -> Paid + Milestone + On-Chain Proof)
  const authorizeSupplierPaymentGate3 = useCallback(
    (prId) => {
      const pr = purchaseRequests.find((p) => p.id === prId);
      if (!pr) return;

      // BUSINESS RULE #3: Cannot pay before physical delivery is confirmed or when DISCREPANCY
      if (pr.status === 'DISCREPANCY') {
        addToast(
          'error',
          'Blocked · Business Rule #3 (Discrepancy Active)',
          `Cannot authorize payout for ${pr.poNumber || pr.id}: delivery is flagged DISCREPANCY ("${pr.discrepancyNote}"). Resolve and confirm delivery first.`
        );
        return;
      }

      if (!pr.deliveryConfirmed || pr.status !== 'EVIDENCE_SUBMITTED') {
        addToast(
          'error',
          'Blocked · Business Rule #3 (Delivery Unconfirmed)',
          `Cannot authorize payout for ${pr.poNumber || pr.id}: physical delivery must be inspected and confirmed by the Institution Rep (UC-19) with verified evidence (UC-24) before payment.`
        );
        return;
      }

      const ts = formatTimestamp();
      const bankRef = `CBE-OUT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 8999)}`;
      const txHash = generateMockTxHash(`SETTLE-${pr.poNumber}-${bankRef}`);
      const blockNumber = nextBlock();

      const proof = {
        eventType: 'SettlementRecordedEvent',
        txHash,
        blockNumber,
        bankRef,
        sha256Hash: pr.evidenceHash,
        anchorStatus: 'ANCHORED',
        timestamp: ts
      };

      setPurchaseRequests((prev) =>
        prev.map((p) =>
          p.id === prId
            ? {
                ...p,
                status: 'PAID',
                bankRef,
                paidAt: ts,
                proof
              }
            : p
        )
      );

      // Automatically advance the linked campaign milestone
      if (pr.milestoneId) {
        setCampaign((prev) => ({
          ...prev,
          milestones: prev.milestones.map((m) => {
            if (m.id !== pr.milestoneId) return m;
            const bumped = Math.min(100, m.progressPct + 35);
            return {
              ...m,
              progressPct: bumped,
              status: bumped === 100 ? 'COMPLETED' : 'IN_PROGRESS',
              updatedAt: ts
            };
          })
        }));
      }

      appendAudit({
        eventType: 'SettlementRecordedEvent',
        reference: `${pr.poNumber} (${formatEGP(pr.approvedAmount)} · ${bankRef})`,
        actor: 'FinancialApprover / DesignatedBank [Gate 3 · UC-26..28]',
        anchorStatus: 'ANCHORED',
        txHash,
        blockNumber,
        bankRef,
        sha256Hash: pr.evidenceHash
      });

      addToast(
        'success',
        'Gate 3 Bank Transfer Settled & Anchored (UC-26..28)',
        `${formatEGP(pr.approvedAmount)} transferred to ${pr.supplierName} (${bankRef}). Moved Committed -> Paid, updated campaign milestone, and anchored settlement proof on-chain.`
      );
    },
    [purchaseRequests, nextBlock, appendAudit, addToast]
  );

  const retryPendingAnchor = useCallback(
    (auditId) => {
      const target = auditTrail.find((a) => a.id === auditId);
      if (!target || target.anchorStatus !== 'PENDING_RETRY') return;
      const newBlock = nextBlock();

      setAuditTrail((prev) =>
        prev.map((a) =>
          a.id === auditId ? { ...a, anchorStatus: 'ANCHORED', blockNumber: newBlock } : a
        )
      );

      // Sync matching donation proof if applicable
      setDonations((prev) =>
        prev.map((d) =>
          d.proof && d.proof.txHash === target.txHash
            ? { ...d, proof: { ...d.proof, anchorStatus: 'ANCHORED', blockNumber: newBlock } }
            : d
        )
      );

      addToast('success', 'Blockchain Anchor Retry Succeeded', `${target.reference} is now ANCHORED at block #${newBlock}.`);
    },
    [auditTrail, nextBlock, addToast]
  );

  // =========================================================================
  // ROLE 4: SUPPLIER ACTIONS (UC-14, UC-18)
  // =========================================================================
  const submitSupplierQuotation = useCallback(
    ({ prId, supplierId, quotedAmount }) => {
      const numericQuote = Number(quotedAmount);
      const supplier = PREAPPROVED_SUPPLIERS.find((s) => s.id === supplierId) || PREAPPROVED_SUPPLIERS[0];
      if (!Number.isFinite(numericQuote) || numericQuote <= 0) {
        addToast('error', 'Invalid Quotation', 'Enter a valid positive EGP quotation amount.');
        return false;
      }

      setPurchaseRequests((prev) =>
        prev.map((p) =>
          p.id === prId
            ? {
                ...p,
                quotedAmount: numericQuote,
                supplierId: supplier.id,
                supplierName: supplier.name,
                supplierIban: supplier.bankIban,
                status: 'QUOTED'
              }
            : p
        )
      );

      addToast(
        'success',
        'Quotation Submitted (UC-14)',
        `${supplier.name} submitted ${formatEGP(numericQuote)} for ${prId}. Ready for Gate 2 Financial Approver review.`
      );
      return true;
    },
    [addToast]
  );

  const markPoDeliveredAndUploadDocs = useCallback(
    ({ prId, invoiceFile, deliveryNoteFile }) => {
      const pr = purchaseRequests.find((p) => p.id === prId);
      if (!pr || (pr.status !== 'PO_ISSUED' && pr.status !== 'DISCREPANCY')) return false;

      const inv = (invoiceFile || '').trim() || `INV-${pr.poNumber}.pdf`;
      const dn = (deliveryNoteFile || '').trim() || `DN-${pr.poNumber}-SIGNED.pdf`;
      const sha256Hash = generateMockSha256(`${pr.poNumber}|${inv}|${dn}|${pr.approvedAmount}|${Date.now()}`);

      setPurchaseRequests((prev) =>
        prev.map((p) =>
          p.id === prId
            ? {
                ...p,
                status: 'DELIVERED_PENDING_INSPECTION',
                deliveryConfirmed: false,
                discrepancyNote: '',
                invoiceFile: inv,
                deliveryNoteFile: dn,
                evidenceHash: sha256Hash,
                evidenceVerified: true
              }
            : p
        )
      );

      addToast(
        'success',
        'Delivery Logged & SHA-256 Hash Computed (UC-18, UC-22)',
        `${pr.poNumber} marked delivered with ${inv} & ${dn} stored off-chain. Integrity hash generated; awaiting Institution Rep physical inspection (UC-19).`
      );
      return true;
    },
    [purchaseRequests, addToast]
  );

  const resetDemo = useCallback(() => {
    blockRef.current = 1843012;
    auditSeqRef.current = 1006;
    setCampaign(structuredClone(INITIAL_STATE.campaign));
    setDonations(structuredClone(INITIAL_STATE.donations));
    setBudgets(structuredClone(INITIAL_STATE.budgets));
    setPurchaseRequests(structuredClone(INITIAL_STATE.purchaseRequests));
    setAuditTrail(structuredClone(INITIAL_STATE.auditTrail));
    setActiveProof(null);
    addToast('info', 'Demo State Reset', 'Restored initial seeded campaign, donations, budgets, orders, and audit records.');
  }, [addToast]);

  // Live action counters for navbar badges
  const roleBadges = useMemo(() => {
    const instTasks =
      purchaseRequests.filter((p) => p.status === 'PR_APPROVED' || p.status === 'DELIVERED_PENDING_INSPECTION').length +
      budgets.filter((b) => b.status === 'REVISION_REQUIRED').length;
    const approverTasks =
      budgets.filter((b) => b.status === 'PROPOSED').length +
      purchaseRequests.filter((p) => p.status === 'QUOTED' || p.status === 'EVIDENCE_SUBMITTED').length;
    const supplierTasks = purchaseRequests.filter(
      (p) => p.status === 'OPEN_FOR_QUOTES' || p.status === 'CORRECTION_REQUIRED' || p.status === 'PO_ISSUED' || p.status === 'DISCREPANCY'
    ).length;
    return {
      donor: donations.length,
      institution: instTasks,
      approver: approverTasks,
      supplier: supplierTasks
    };
  }, [donations.length, budgets, purchaseRequests]);

  const value = {
    role,
    setRole,
    campaign,
    donations,
    budgets,
    purchaseRequests,
    auditTrail,
    ledger,
    roleBadges,
    suppliers: PREAPPROVED_SUPPLIERS,
    activeProof,
    setActiveProof,
    toasts,
    dismissToast,
    makeDonation,
    simulateBankSettlement,
    proposeBudget,
    resubmitRevisedBudget,
    createPurchaseRequest,
    issuePurchaseOrder,
    confirmPhysicalDelivery,
    reportDeliveryDiscrepancy,
    updateMilestoneProgress,
    approveBudgetGate1,
    requestBudgetRevision,
    approvePurchaseGate2,
    requestPurchaseCorrection,
    authorizeSupplierPaymentGate3,
    retryPendingAnchor,
    submitSupplierQuotation,
    markPoDeliveredAndUploadDocs,
    resetDemo
  };

  return <CharityContext.Provider value={value}>{children}</CharityContext.Provider>;
}

export function useCharity() {
  const ctx = useContext(CharityContext);
  if (!ctx) throw new Error('useCharity must be used inside CharityProvider');
  return ctx;
}
