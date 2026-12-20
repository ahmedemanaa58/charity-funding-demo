import React from 'react';

const STATUS_MAP = {
  // Donation & Settlement
  PSP_VERIFIED: { label: 'PSP Verified (Unsettled)', tone: 'badge-blue' },
  BANK_SETTLED: { label: 'Bank Settled (CBE)', tone: 'badge-emerald' },

  // Budgets (Gate 1)
  PROPOSED: { label: 'Proposed · Gate 1', tone: 'badge-amber' },
  APPROVED: { label: 'Approved · Gate 1', tone: 'badge-emerald' },
  REVISION_REQUIRED: { label: 'Revision Required', tone: 'badge-rose' },

  // Purchase Requests & Orders (Gate 2 -> Delivery -> Gate 3)
  OPEN_FOR_QUOTES: { label: 'Open for Quotes', tone: 'badge-slate' },
  QUOTED: { label: 'Quoted · Gate 2', tone: 'badge-blue' },
  CORRECTION_REQUIRED: { label: 'Correction Required', tone: 'badge-rose' },
  PR_APPROVED: { label: 'PR Approved · Issue PO', tone: 'badge-teal' },
  PO_ISSUED: { label: 'PO Issued (Committed)', tone: 'badge-amber' },
  DELIVERED_PENDING_INSPECTION: { label: 'Delivered · Inspect', tone: 'badge-blue' },
  DISCREPANCY: { label: 'DISCREPANCY (Pay Blocked)', tone: 'badge-rose' },
  EVIDENCE_SUBMITTED: { label: 'Delivery Confirmed · Gate 3', tone: 'badge-purple' },
  PAID: { label: 'Paid & Settled', tone: 'badge-emerald' },

  // Milestones
  PLANNED: { label: 'Planned', tone: 'badge-slate' },
  IN_PROGRESS: { label: 'In Progress', tone: 'badge-blue' },
  COMPLETED: { label: 'Completed', tone: 'badge-emerald' },

  // Blockchain Anchor Status
  ANCHORED: { label: 'ANCHORED', tone: 'badge-emerald' },
  PENDING_RETRY: { label: 'PENDING_RETRY', tone: 'badge-amber' }
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || { label: status, tone: 'badge-slate' };
  return (
    <span className={`status-badge ${cfg.tone}`}>
      <span className="status-dot" aria-hidden="true" />
      {cfg.label}
    </span>
  );
}
