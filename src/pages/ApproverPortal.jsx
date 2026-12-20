import React, { useState, useMemo } from 'react';
import { useCharity, formatEGP } from '../context/CharityContext';
import BudgetLedger from '../components/BudgetLedger';
import StatusBadge from '../components/StatusBadge';

/**
 * Role 3: Financial Approver Portal — 3 Mandatory Governance Gates + Filterable Audit Trail
 * - Gate 1 (Budget Approval): Approve or request revision on proposed budgets (UC-10, UC-11)
 * - Gate 2 (Purchase Request Approval): Review supplier quotation vs remaining budget (UC-15, UC-16)
 * - Gate 3 (Evidence Review & Payment Authorization): Verify SHA-256 badge & delivery, then authorize bank payout (UC-23..28)
 * - Audit Trail (UC-29): Filter by anchor status (ANCHORED / PENDING_RETRY) & retry pending anchors
 */
export default function ApproverPortal() {
  const {
    budgets,
    purchaseRequests,
    auditTrail,
    ledger,
    approveBudgetGate1,
    requestBudgetRevision,
    approvePurchaseGate2,
    requestPurchaseCorrection,
    authorizeSupplierPaymentGate3,
    retryPendingAnchor,
    setActiveProof
  } = useCharity();

  const [gate1Notes, setGate1Notes] = useState({});
  const [gate2Notes, setGate2Notes] = useState({});
  const [anchorFilter, setAnchorFilter] = useState('ALL');
  const [eventFilter, setEventFilter] = useState('ALL');

  const proposedBudgets = budgets.filter((b) => b.status === 'PROPOSED');
  const quotedPRs = purchaseRequests.filter((pr) => pr.status === 'QUOTED');
  // Show all active committed POs in Gate 3 so Approver can pay ready ones AND test Rule #3 block on unconfirmed/discrepancy ones
  const gate3Queue = purchaseRequests.filter((pr) =>
    ['EVIDENCE_SUBMITTED', 'DELIVERED_PENDING_INSPECTION', 'DISCREPANCY', 'PO_ISSUED'].includes(pr.status)
  );

  const eventTypes = useMemo(() => {
    const set = new Set(auditTrail.map((a) => a.eventType));
    return ['ALL', ...Array.from(set)];
  }, [auditTrail]);

  const filteredAudit = useMemo(() => {
    return auditTrail.filter((a) => {
      if (anchorFilter !== 'ALL' && a.anchorStatus !== anchorFilter) return false;
      if (eventFilter !== 'ALL' && a.eventType !== eventFilter) return false;
      return true;
    });
  }, [auditTrail, anchorFilter, eventFilter]);

  return (
    <div className="stack-lg">
      {/* Role Header */}
      <section className="role-banner">
        <div>
          <div className="role-banner-eyebrow">Actor 3 · Financial Approver Portal [Gates 1–3 · UC-05, UC-10..11, UC-15..16, UC-23..29]</div>
          <h1>Three Mandatory Financial Control Gates &amp; Immutable Audit Trail</h1>
          <p>
            Enforce segregation of duties across Budget Allocation (Gate 1), Purchase Quotation Approval (Gate 2), and Delivery/Evidence-Gated Bank Payouts (Gate 3).
          </p>
        </div>
        <div className="role-meta-pill">
          <span>Authority Role: <strong>Senior Financial Controller</strong></span>
          <span>Pending Approvals: <strong>{proposedBudgets.length + quotedPRs.length + gate3Queue.filter((p) => p.status === 'EVIDENCE_SUBMITTED').length}</strong></span>
        </div>
      </section>

      {/* Live 4-State Budget Ledger */}
      <BudgetLedger />

      {/* GATE 1 & GATE 2 */}
      <div className="grid-2">
        {/* Gate 1: Budget Approval */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <div className="row-gap">
                <span className="gate-header-pill">Gate 1</span>
                <h2>Budget Proposal Approval [UC-10, UC-11]</h2>
              </div>
              <span className="card-subtitle">
                Re-validates proposal against remaining unallocated Settled Pool ({formatEGP(ledger.unallocatedSettled)})
              </span>
            </div>
          </div>

          <div className="card-body">
            {proposedBudgets.length === 0 ? (
              <div className="empty-state">
                No budget proposals pending Gate 1 review. Propose a budget in the <strong>Institution Rep</strong> portal.
              </div>
            ) : (
              <div className="stack-md">
                {proposedBudgets.map((b) => {
                  const exceeds = b.allocatedAmount > ledger.unallocatedSettled;
                  return (
                    <div key={b.id} className={`gate-item-card ${exceeds ? 'highlight-warning' : ''}`}>
                      <div className="row-between">
                        <strong>{b.id}: {b.title}</strong>
                        <StatusBadge status={b.status} />
                      </div>
                      <div className="gate-meta-row">
                        <span>Requested: <strong>{formatEGP(b.allocatedAmount)}</strong></span>
                        <span>Available Settled Pool: <strong>{formatEGP(ledger.unallocatedSettled)}</strong></span>
                        <span>Proposed: {b.proposedAt}</span>
                      </div>
                      <input
                        className="form-input"
                        placeholder="Optional review comment / revision instructions..."
                        value={gate1Notes[b.id] || ''}
                        onChange={(e) => setGate1Notes((prev) => ({ ...prev, [b.id]: e.target.value }))}
                      />
                      <div className="row-between">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => requestBudgetRevision(b.id, gate1Notes[b.id])}
                        >
                          Request Revision (UC-11)
                        </button>
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => approveBudgetGate1(b.id)}
                        >
                          Approve Budget (Gate 1)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Gate 2: Purchase Request & Quotation Approval */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <div className="row-gap">
                <span className="gate-header-pill">Gate 2</span>
                <h2>Purchase Quotation Approval [UC-15, UC-16]</h2>
              </div>
              <span className="card-subtitle">
                Rule #2: Strictly blocks quotations exceeding remaining approved budget
              </span>
            </div>
          </div>

          <div className="card-body">
            {quotedPRs.length === 0 ? (
              <div className="empty-state">
                No supplier quotations pending Gate 2 review. Submit a quote in the <strong>Supplier</strong> portal.
              </div>
            ) : (
              <div className="stack-md">
                {quotedPRs.map((pr) => {
                  const bInfo = ledger.budgetBreakdown[pr.budgetId] || { remainingForGate2: 0 };
                  const overBudget = pr.quotedAmount > bInfo.remainingForGate2;
                  return (
                    <div key={pr.id} className={`gate-item-card ${overBudget ? 'highlight-warning' : ''}`}>
                      <div className="row-between">
                        <strong>{pr.id}: {pr.title}</strong>
                        <StatusBadge status={pr.status} />
                      </div>
                      <div className="gate-meta-row">
                        <span>Supplier: <strong>{pr.supplierName}</strong></span>
                        <span>Quoted: <strong style={{ color: overBudget ? 'var(--rose-700)' : 'var(--slate-900)' }}>{formatEGP(pr.quotedAmount)}</strong></span>
                        <span>Budget ({pr.budgetId}) Remaining: <strong>{formatEGP(bInfo.remainingForGate2)}</strong></span>
                      </div>
                      {overBudget && (
                        <div className="rule-callout">
                          <strong>Over-Budget Alert (Rule #2):</strong> Quotation exceeds remaining approved budget by{' '}
                          {formatEGP(pr.quotedAmount - bInfo.remainingForGate2)}. Clicking Approve will trigger the Rule #2 block.
                        </div>
                      )}
                      <input
                        className="form-input"
                        placeholder="Optional correction instructions..."
                        value={gate2Notes[pr.id] || ''}
                        onChange={(e) => setGate2Notes((prev) => ({ ...prev, [pr.id]: e.target.value }))}
                      />
                      <div className="row-between">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => requestPurchaseCorrection(pr.id, gate2Notes[pr.id])}
                        >
                          Request Correction (UC-16)
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => approvePurchaseGate2(pr.id)}
                        >
                          Approve Quotation (Gate 2)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* GATE 3: Evidence Review & Bank Transfer Payment Authorization */}
      <section className="card">
        <div className="card-header">
          <div className="card-header-title">
            <div className="row-gap">
              <span className="gate-header-pill">Gate 3</span>
              <h2>Evidence Review &amp; Bank Payout Authorization [UC-23..28]</h2>
            </div>
            <span className="card-subtitle">
              Rule #3: Supplier payment requires confirmed physical delivery + SHA-256 verified evidence. Moves Committed &rarr; Paid and anchors settlement on-chain.
            </span>
          </div>
        </div>
        <div className="card-body">
          {gate3Queue.length === 0 ? (
            <div className="empty-state">All committed Purchase Orders have been settled!</div>
          ) : (
            <div className="stack-md">
              {gate3Queue.map((po) => {
                const isReady = po.status === 'EVIDENCE_SUBMITTED' && po.deliveryConfirmed;
                const isDiscrepancy = po.status === 'DISCREPANCY';
                return (
                  <div key={po.id} className={`gate-item-card ${isDiscrepancy ? 'highlight-warning' : ''}`}>
                    <div className="row-between">
                      <div>
                        <strong>{po.poNumber || po.id} — {po.title}</strong>
                        <div className="text-muted">
                          Supplier: {po.supplierName} · IBAN: <span className="mono">{po.supplierIban}</span>
                        </div>
                      </div>
                      <StatusBadge status={po.status} />
                    </div>

                    <div className="gate-meta-row">
                      <span>Committed Amount: <strong>{formatEGP(po.approvedAmount)}</strong></span>
                      <span>
                        Physical Delivery:{' '}
                        <strong style={{ color: po.deliveryConfirmed ? 'var(--emerald-700)' : 'var(--rose-700)' }}>
                          {po.deliveryConfirmed ? 'Confirmed (UC-19 ✓)' : isDiscrepancy ? 'DISCREPANCY FLAGGED' : 'Not Yet Confirmed'}
                        </strong>
                      </span>
                      {po.invoiceFile && (
                        <span>Off-Chain Files: <span className="mono">{po.invoiceFile}</span> / <span className="mono">{po.deliveryNoteFile}</span></span>
                      )}
                    </div>

                    {isDiscrepancy && (
                      <div className="rule-callout">
                        <strong>Discrepancy Reported:</strong> {po.discrepancyNote} — Payout is strictly blocked under Business Rule #3.
                      </div>
                    )}

                    <div className="row-between">
                      <div className="row-gap">
                        {po.evidenceHash ? (
                          <span className="integrity-pill">
                            SHA-256 Integrity Verified ✓ ({po.evidenceHash.slice(0, 12)}…)
                          </span>
                        ) : (
                          <span className="integrity-pill missing">
                            Awaiting Supplier Invoice &amp; SHA-256 Hash
                          </span>
                        )}
                        {po.proof && (
                          <button
                            type="button"
                            className="btn btn-proof"
                            onClick={() =>
                              setActiveProof({
                                ...po.proof,
                                title: `Evidence & PO Audit Proof · ${po.poNumber}`
                              })
                            }
                          >
                            Inspect On-Chain Hash
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        className={`btn btn-sm ${isReady ? 'btn-success' : 'btn-outline'}`}
                        onClick={() => authorizeSupplierPaymentGate3(po.id)}
                      >
                        {isReady ? 'Authorize CBE Bank Transfer (Gate 3)' : 'Attempt Payout (Test Rule #3 Guard)'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Filterable Financial & Evidence Audit Trail [UC-29] */}
      <section className="card">
        <div className="card-header">
          <div className="card-header-title">
            <h2>Financial &amp; Evidence Audit Trail [UC-29]</h2>
            <span className="card-subtitle">
              Chronological off-chain ledger &amp; internal EVM anchoring log with async PENDING_RETRY recovery
            </span>
          </div>

          <div className="filter-bar">
            {['ALL', 'ANCHORED', 'PENDING_RETRY'].map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-chip ${anchorFilter === st ? 'active' : ''}`}
                onClick={() => setAnchorFilter(st)}
              >
                {st === 'ALL' ? `All (${auditTrail.length})` : st}
              </button>
            ))}

            <select
              className="form-select"
              style={{ width: 'auto', padding: '5px 10px', fontSize: 12 }}
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              aria-label="Filter by event type"
            >
              {eventTypes.map((et) => (
                <option key={et} value={et}>
                  {et === 'ALL' ? 'All Event Types' : et}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Event Type</th>
                <th>Reference</th>
                <th>On-Chain Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAudit.map((row) => (
                <tr key={row.id}>
                  <td className="text-muted" style={{ whiteSpace: 'nowrap' }}>{row.timestamp}</td>
                  <td>
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--purple-700)' }}>
                      {row.eventType}
                    </span>
                    <div className="text-muted">{row.actor}</div>
                  </td>
                  <td>{row.reference}</td>
                  <td><StatusBadge status={row.anchorStatus} /></td>
                  <td>
                    <div className="row-gap">
                      <button
                        type="button"
                        className="btn btn-proof"
                        onClick={() =>
                          setActiveProof({
                            ...row,
                            title: `${row.eventType} · ${row.reference}`
                          })
                        }
                      >
                        Verified Proof ✓
                      </button>
                      {row.anchorStatus === 'PENDING_RETRY' && (
                        <button
                          type="button"
                          className="btn btn-warning btn-sm"
                          onClick={() => retryPendingAnchor(row.id)}
                        >
                          Retry Anchor
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
