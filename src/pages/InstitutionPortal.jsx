import React, { useState } from 'react';
import { useCharity, formatEGP } from '../context/CharityContext';
import BudgetLedger from '../components/BudgetLedger';
import StatusBadge from '../components/StatusBadge';

/**
 * Role 2: Institution Representative Portal
 * - Propose project budgets (strictly capped by remaining Settled Pool — Rule #1)
 * - Create Purchase Requests linked to Gate-1-approved budgets
 * - Issue Purchase Orders after Gate 2 approval (UC-17: Available -> Committed)
 * - Confirm physical delivery or report discrepancy after supplier uploads docs (UC-19 / UC-20)
 * - Update campaign milestone progress (UC-07)
 */
export default function InstitutionPortal() {
  const {
    campaign,
    budgets,
    purchaseRequests,
    ledger,
    proposeBudget,
    resubmitRevisedBudget,
    createPurchaseRequest,
    issuePurchaseOrder,
    confirmPhysicalDelivery,
    reportDeliveryDiscrepancy,
    updateMilestoneProgress
  } = useCharity();

  const approvedBudgets = budgets.filter((b) => b.status === 'APPROVED');
  const revisionBudgets = budgets.filter((b) => b.status === 'REVISION_REQUIRED');
  const readyForPo = purchaseRequests.filter((pr) => pr.status === 'PR_APPROVED');
  const pendingInspection = purchaseRequests.filter((pr) => pr.status === 'DELIVERED_PENDING_INSPECTION');

  // Form states
  const [bdgTitle, setBdgTitle] = useState('Q3 Institutional Sanitation & Solar Backup Batteries');
  const [bdgCategory, setBdgCategory] = useState('Facility Infrastructure');
  const [bdgMilestone, setBdgMilestone] = useState('MS-04');
  const [bdgAmount, setBdgAmount] = useState('40000');

  const [prBudgetId, setPrBudgetId] = useState(approvedBudgets[0]?.id || 'BDG-2026-01');
  const [prMilestoneId, setPrMilestoneId] = useState('MS-03');
  const [prTitle, setPrTitle] = useState('Bulk Winter Blankets & Fire-Retardant Mattresses');
  const [prEstimate, setPrEstimate] = useState('18000');

  const [revisionAmounts, setRevisionAmounts] = useState({});
  const [discrepancyNotes, setDiscrepancyNotes] = useState({});

  const handleProposeBudget = (e) => {
    e.preventDefault();
    const ok = proposeBudget({
      title: bdgTitle,
      category: bdgCategory,
      milestoneId: bdgMilestone,
      amount: bdgAmount
    });
    if (ok) {
      setBdgTitle('');
      setBdgAmount('');
    }
  };

  const handleCreatePR = (e) => {
    e.preventDefault();
    const ok = createPurchaseRequest({
      budgetId: prBudgetId || approvedBudgets[0]?.id,
      milestoneId: prMilestoneId,
      title: prTitle,
      estimatedAmount: prEstimate
    });
    if (ok) {
      setPrTitle('');
      setPrEstimate('');
    }
  };

  return (
    <div className="stack-lg">
      {/* Role Header */}
      <section className="role-banner">
        <div>
          <div className="role-banner-eyebrow">Actor 2 · Institution Representative Portal [UC-07, UC-08, UC-12, UC-17, UC-19..21]</div>
          <h1>Budget Proposals, Procurement Requests &amp; Physical Delivery Verification</h1>
          <p>
            Propose project budgets capped by CBE-settled funds, open Purchase Requests, issue Purchase Orders after Gate 2, and confirm physical deliveries before Gate 3 payout.
          </p>
        </div>
        <div className="role-meta-pill">
          <span>Logged In As: <strong>Operations Manager (Al-Amal Care Home)</strong></span>
          <span>Unallocated Settled Cap: <strong>{formatEGP(ledger.unallocatedSettled)}</strong></span>
        </div>
      </section>

      {/* Live 4-State Budget Ledger */}
      <BudgetLedger />

      {/* Budget Proposal + Create Purchase Request */}
      <div className="grid-2">
        {/* Propose Budget */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>1. Propose Project Budget [UC-08, UC-09]</h2>
              <span className="card-subtitle">
                Strictly capped by remaining unallocated Settled Pool ({formatEGP(ledger.unallocatedSettled)})
              </span>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={handleProposeBudget} className="stack-md">
              <div className="form-field">
                <label className="form-label" htmlFor="bdg-title">Budget Title</label>
                <input
                  id="bdg-title"
                  className="form-input"
                  value={bdgTitle}
                  onChange={(e) => setBdgTitle(e.target.value)}
                  placeholder="e.g., Q3 Institutional Facility Maintenance"
                  required
                />
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="bdg-amount">Proposed Amount (EGP)</label>
                  <input
                    id="bdg-amount"
                    type="number"
                    min="1000"
                    step="1000"
                    className="form-input"
                    value={bdgAmount}
                    onChange={(e) => setBdgAmount(e.target.value)}
                    required
                  />
                  <span className="form-hint">
                    Tip: Enter &gt; {formatEGP(ledger.unallocatedSettled)} to demo Rule #1 block.
                  </span>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="bdg-ms">Target Milestone</label>
                  <select
                    id="bdg-ms"
                    className="form-select"
                    value={bdgMilestone}
                    onChange={(e) => setBdgMilestone(e.target.value)}
                  >
                    {campaign.milestones.map((m) => (
                      <option key={m.id} value={m.id}>{m.id} — {m.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="bdg-cat">Category</label>
                <input
                  id="bdg-cat"
                  className="form-input"
                  value={bdgCategory}
                  onChange={(e) => setBdgCategory(e.target.value)}
                />
              </div>

              <div className="row-between">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setBdgAmount(String(ledger.unallocatedSettled + 50000))}
                >
                  Fill Over-Cap Test Value
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Budget to Gate 1
                </button>
              </div>
            </form>

            {revisionBudgets.length > 0 && (
              <div className="stack-sm" style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--slate-200)' }}>
                <div className="form-label" style={{ color: 'var(--rose-700)' }}>
                  Budgets Returned for Revision (UC-11)
                </div>
                {revisionBudgets.map((b) => (
                  <div key={b.id} className="gate-item-card highlight-warning">
                    <div className="row-between">
                      <strong>{b.id}: {b.title}</strong>
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="text-muted">Approver Note: {b.approverComments}</div>
                    <div className="row-gap">
                      <input
                        type="number"
                        className="form-input"
                        style={{ maxWidth: 180 }}
                        value={revisionAmounts[b.id] ?? b.allocatedAmount}
                        onChange={(e) => setRevisionAmounts((prev) => ({ ...prev, [b.id]: e.target.value }))}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => resubmitRevisedBudget(b.id, revisionAmounts[b.id] ?? b.allocatedAmount)}
                      >
                        Resubmit Revised Budget
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Create Purchase Request */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>2. Create Purchase Request [UC-12, UC-13]</h2>
              <span className="card-subtitle">
                Must link to a Gate-1-approved budget (Rule #2: Budget approval does not auto-approve purchases)
              </span>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={handleCreatePR} className="stack-md">
              <div className="form-field">
                <label className="form-label" htmlFor="pr-budget">Approved Project Budget</label>
                <select
                  id="pr-budget"
                  className="form-select"
                  value={prBudgetId}
                  onChange={(e) => setPrBudgetId(e.target.value)}
                >
                  {approvedBudgets.map((b) => {
                    const info = ledger.budgetBreakdown[b.id];
                    return (
                      <option key={b.id} value={b.id}>
                        {b.id} — {b.title} (Remaining: {formatEGP(info?.remainingForGate2 || 0)})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="pr-title">Institutional Procurement Item Description</label>
                <input
                  id="pr-title"
                  className="form-input"
                  value={prTitle}
                  onChange={(e) => setPrTitle(e.target.value)}
                  placeholder="Aggregated institutional supplies (no personal PII)"
                  required
                />
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="pr-est">Estimated Cost (EGP)</label>
                  <input
                    id="pr-est"
                    type="number"
                    min="500"
                    step="500"
                    className="form-input"
                    value={prEstimate}
                    onChange={(e) => setPrEstimate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="pr-ms">Linked Campaign Milestone</label>
                  <select
                    id="pr-ms"
                    className="form-select"
                    value={prMilestoneId}
                    onChange={(e) => setPrMilestoneId(e.target.value)}
                  >
                    {campaign.milestones.map((m) => (
                      <option key={m.id} value={m.id}>{m.id} — {m.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row-between">
                <span className="text-muted">Opens immediately on Supplier Portal for quotation (UC-14).</span>
                <button type="submit" className="btn btn-primary" disabled={approvedBudgets.length === 0}>
                  Open Purchase Request
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>

      {/* Action Queue: Issue POs (UC-17) + Inspect & Confirm Physical Delivery (UC-19/20) */}
      <div className="grid-2">
        {/* Issue PO after Gate 2 */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>3. Issue Purchase Orders [UC-17 · Gate 2 Passed]</h2>
              <span className="card-subtitle">
                Moves funds Available &rarr; Committed in off-chain ledger and submits PO on-chain
              </span>
            </div>
            <StatusBadge status="PR_APPROVED" />
          </div>
          <div className="card-body">
            {readyForPo.length === 0 ? (
              <div className="empty-state">
                No Purchase Requests awaiting PO issuance. Approve a quoted PR in the <strong>Financial Approver</strong> portal (Gate 2) first.
              </div>
            ) : (
              <div className="stack-md">
                {readyForPo.map((pr) => (
                  <div key={pr.id} className="gate-item-card">
                    <div className="row-between">
                      <strong>{pr.id} — {pr.title}</strong>
                      <StatusBadge status={pr.status} />
                    </div>
                    <div className="gate-meta-row">
                      <span>Budget: <strong>{pr.budgetId}</strong></span>
                      <span>Supplier: <strong>{pr.supplierName}</strong></span>
                      <span>Approved Quote: <strong>{formatEGP(pr.approvedAmount)}</strong></span>
                    </div>
                    <div className="row-between">
                      <span className="text-muted">{pr.approverComments}</span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => issuePurchaseOrder(pr.id)}
                      >
                        Issue PO &amp; Commit Funds
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Confirm Physical Delivery or Report Discrepancy */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>4. Physical Delivery Inspection [UC-19, UC-20, UC-21]</h2>
              <span className="card-subtitle">
                Inspect supplier-delivered POs to confirm delivery &amp; anchor evidence, or flag a discrepancy
              </span>
            </div>
            <StatusBadge status="DELIVERED_PENDING_INSPECTION" />
          </div>
          <div className="card-body">
            {pendingInspection.length === 0 ? (
              <div className="empty-state">
                No deliveries awaiting physical inspection. Mark an issued PO delivered in the <strong>Supplier</strong> portal.
              </div>
            ) : (
              <div className="stack-md">
                {pendingInspection.map((pr) => (
                  <div key={pr.id} className="gate-item-card">
                    <div className="row-between">
                      <strong>{pr.poNumber} — {pr.title}</strong>
                      <StatusBadge status={pr.status} />
                    </div>
                    <div className="gate-meta-row">
                      <span>Supplier: <strong>{pr.supplierName}</strong></span>
                      <span>Amount: <strong>{formatEGP(pr.approvedAmount)}</strong></span>
                      <span>Off-Chain Docs: <span className="mono">{pr.invoiceFile}</span>, <span className="mono">{pr.deliveryNoteFile}</span></span>
                    </div>
                    <div className="form-field">
                      <input
                        className="form-input"
                        placeholder="Optional discrepancy note (only if reporting an issue)..."
                        value={discrepancyNotes[pr.id] || ''}
                        onChange={(e) => setDiscrepancyNotes((prev) => ({ ...prev, [pr.id]: e.target.value }))}
                      />
                    </div>
                    <div className="row-between">
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => reportDeliveryDiscrepancy(pr.id, discrepancyNotes[pr.id])}
                      >
                        Report Discrepancy (Block Pay)
                      </button>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => confirmPhysicalDelivery(pr.id)}
                      >
                        Confirm Delivery &amp; Submit Evidence
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* All Budgets & Purchase Orders Overview + Milestone Updater */}
      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>Project Budgets &amp; Live Remaining Caps</h2>
              <span className="card-subtitle">Per-budget breakdown of Allocated, Committed, Paid &amp; Available</span>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Budget</th>
                  <th>Allocated</th>
                  <th>Committed / Paid</th>
                  <th>Available</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((b) => {
                  const info = ledger.budgetBreakdown[b.id] || { committed: 0, paid: 0, available: 0 };
                  return (
                    <tr key={b.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{b.id}</div>
                        <div className="text-muted">{b.title}</div>
                      </td>
                      <td className="amount-cell">{formatEGP(b.allocatedAmount)}</td>
                      <td className="text-muted">
                        C: {formatEGP(info.committed)}<br />P: {formatEGP(info.paid)}
                      </td>
                      <td className="amount-cell" style={{ color: 'var(--teal-900)' }}>
                        {b.status === 'APPROVED' ? formatEGP(info.available) : '—'}
                      </td>
                      <td><StatusBadge status={b.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>5. Update Campaign Milestones [UC-07]</h2>
              <span className="card-subtitle">Updates DB timestamp, anchors milestone hash, and syncs to Donor Dashboard</span>
            </div>
          </div>
          <div className="card-body">
            <div className="milestone-list">
              {campaign.milestones.map((ms) => (
                <div key={ms.id} className="milestone-item">
                  <div className="milestone-header">
                    <span className="milestone-title">{ms.id}: {ms.title}</span>
                    <StatusBadge status={ms.status} />
                  </div>
                  <div className="row-between" style={{ marginTop: 8 }}>
                    <span className="text-muted">Current: <strong>{ms.progressPct}%</strong> · {ms.updatedAt}</span>
                    <div className="row-gap">
                      {[50, 80, 100].map((val) => (
                        <button
                          key={val}
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={ms.progressPct === val}
                          onClick={() => updateMilestoneProgress(ms.id, val)}
                        >
                          Set {val}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
