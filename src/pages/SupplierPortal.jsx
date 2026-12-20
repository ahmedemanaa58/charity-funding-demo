import React, { useState } from 'react';
import { useCharity, formatEGP } from '../context/CharityContext';
import StatusBadge from '../components/StatusBadge';

/**
 * Role 4: Pre-Approved Supplier Portal
 * - Submit EGP quotations against open Purchase Requests (UC-14)
 * - Mark issued POs delivered & upload invoice/delivery note with auto-generated SHA-256 hash (UC-18)
 * - Track payment settlements and verify proofs on-chain
 */
export default function SupplierPortal() {
  const {
    suppliers,
    purchaseRequests,
    ledger,
    submitSupplierQuotation,
    markPoDeliveredAndUploadDocs,
    setActiveProof
  } = useCharity();

  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0].id);
  const [quoteInputs, setQuoteInputs] = useState({});
  const [invoiceInputs, setInvoiceInputs] = useState({});
  const [deliveryInputs, setDeliveryInputs] = useState({});

  const activeSupplier = suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];

  const openForQuotes = purchaseRequests.filter(
    (pr) => pr.status === 'OPEN_FOR_QUOTES' || pr.status === 'CORRECTION_REQUIRED'
  );
  const activePosToDeliver = purchaseRequests.filter(
    (pr) => pr.status === 'PO_ISSUED' || pr.status === 'DISCREPANCY'
  );
  const deliveredOrPaid = purchaseRequests.filter((pr) =>
    ['DELIVERED_PENDING_INSPECTION', 'EVIDENCE_SUBMITTED', 'PAID'].includes(pr.status)
  );

  return (
    <div className="stack-lg">
      {/* Role Header */}
      <section className="role-banner">
        <div>
          <div className="role-banner-eyebrow">Actor 4 · Pre-Approved Supplier Portal [UC-14, UC-17, UC-18, UC-21]</div>
          <h1>Supplier Quotations, PO Fulfillment &amp; Off-Chain Evidence Upload</h1>
          <p>
            Submit competitive EGP quotations against open Purchase Requests, fulfill issued Purchase Orders, and upload invoices/delivery notes with automatic SHA-256 integrity hashing.
          </p>
        </div>

        <div className="role-meta-pill" style={{ minWidth: 280 }}>
          <label className="form-label" htmlFor="sup-select" style={{ marginBottom: 4 }}>
            Active Pre-Approved Vendor Profile
          </label>
          <select
            id="sup-select"
            className="form-select"
            style={{ padding: '6px 9px', fontSize: 12.5 }}
            value={selectedSupplierId}
            onChange={(e) => setSelectedSupplierId(e.target.value)}
          >
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <span style={{ marginTop: 4 }}>
            Tax Reg: <strong className="mono">{activeSupplier.taxRegNumber}</strong>
          </span>
          <span>
            Bank IBAN: <strong className="mono">{activeSupplier.bankIban}</strong>
          </span>
        </div>
      </section>

      {/* Open Purchase Requests + Issued POs to Deliver */}
      <div className="grid-2">
        {/* 1. Open PRs — Submit Quotation */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>1. Open Purchase Requests — Submit Quotation [UC-14]</h2>
              <span className="card-subtitle">
                Submitted quotes move directly to Financial Approver Gate 2 for budget validation
              </span>
            </div>
          </div>

          <div className="card-body">
            {openForQuotes.length === 0 ? (
              <div className="empty-state">
                No open Purchase Requests awaiting quotations. Create a new Purchase Request in the <strong>Institution Rep</strong> portal.
              </div>
            ) : (
              <div className="stack-md">
                {openForQuotes.map((pr) => {
                  const bInfo = ledger.budgetBreakdown[pr.budgetId] || { remainingForGate2: 0 };
                  const val = quoteInputs[pr.id] ?? String(pr.estimatedAmount);
                  return (
                    <div key={pr.id} className={`gate-item-card ${pr.status === 'CORRECTION_REQUIRED' ? 'highlight-warning' : ''}`}>
                      <div className="row-between">
                        <strong>{pr.id} — {pr.title}</strong>
                        <StatusBadge status={pr.status} />
                      </div>
                      <div className="gate-meta-row">
                        <span>Linked Budget: <strong>{pr.budgetId}</strong></span>
                        <span>Institution Estimate: <strong>{formatEGP(pr.estimatedAmount)}</strong></span>
                        <span>Remaining Budget Cap: <strong>{formatEGP(bInfo.remainingForGate2)}</strong></span>
                      </div>
                      {pr.status === 'CORRECTION_REQUIRED' && (
                        <div className="rule-callout">
                          <strong>Gate 2 Correction Requested:</strong> {pr.approverComments}
                        </div>
                      )}
                      <div className="row-between">
                        <div className="row-gap">
                          <input
                            type="number"
                            min="500"
                            step="500"
                            className="form-input"
                            style={{ width: 170 }}
                            value={val}
                            onChange={(e) => setQuoteInputs((prev) => ({ ...prev, [pr.id]: e.target.value }))}
                            aria-label={`Quotation EGP for ${pr.id}`}
                          />
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() =>
                              setQuoteInputs((prev) => ({
                                ...prev,
                                [pr.id]: String(bInfo.remainingForGate2 + 25000)
                              }))
                            }
                            title="Fill an intentionally over-budget quote to test Gate 2 Business Rule #2"
                          >
                            Test Over-Budget Quote
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            submitSupplierQuotation({
                              prId: pr.id,
                              supplierId: activeSupplier.id,
                              quotedAmount: val
                            })
                          }
                        >
                          Submit Quotation
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 2. Issued POs — Mark Delivered & Upload Invoice / Delivery Note */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>2. Issued POs — Deliver &amp; Upload Evidence [UC-18]</h2>
              <span className="card-subtitle">
                Documents remain off-chain while a tamper-evident SHA-256 hash is auto-generated
              </span>
            </div>
          </div>

          <div className="card-body">
            {activePosToDeliver.length === 0 ? (
              <div className="empty-state">
                No issued Purchase Orders awaiting delivery. Issue an approved PO in the <strong>Institution Rep</strong> portal (UC-17).
              </div>
            ) : (
              <div className="stack-md">
                {activePosToDeliver.map((po) => {
                  const invVal = invoiceInputs[po.id] ?? `INV-${po.poNumber}.pdf`;
                  const dnVal = deliveryInputs[po.id] ?? `DN-${po.poNumber}-SIGNED.pdf`;
                  return (
                    <div key={po.id} className={`gate-item-card ${po.status === 'DISCREPANCY' ? 'highlight-warning' : ''}`}>
                      <div className="row-between">
                        <strong>{po.poNumber} — {po.title}</strong>
                        <StatusBadge status={po.status} />
                      </div>
                      <div className="gate-meta-row">
                        <span>Committed Value: <strong>{formatEGP(po.approvedAmount)}</strong></span>
                        <span>Vendor: <strong>{po.supplierName}</strong></span>
                      </div>
                      {po.status === 'DISCREPANCY' && (
                        <div className="rule-callout">
                          <strong>Discrepancy Reported by Institution:</strong> {po.discrepancyNote}. Correct delivery and upload revised docs below.
                        </div>
                      )}
                      <div className="form-grid">
                        <div className="form-field">
                          <label className="form-label">Tax Invoice File (Off-Chain)</label>
                          <input
                            className="form-input mono"
                            value={invVal}
                            onChange={(e) => setInvoiceInputs((prev) => ({ ...prev, [po.id]: e.target.value }))}
                          />
                        </div>
                        <div className="form-field">
                          <label className="form-label">Signed Delivery Note (Off-Chain)</label>
                          <input
                            className="form-input mono"
                            value={dnVal}
                            onChange={(e) => setDeliveryInputs((prev) => ({ ...prev, [po.id]: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div className="row-between">
                        <span className="text-muted">Auto-generates SHA-256 digest &amp; notifies Institution Rep.</span>
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() =>
                            markPoDeliveredAndUploadDocs({
                              prId: po.id,
                              invoiceFile: invVal,
                              deliveryNoteFile: dnVal
                            })
                          }
                        >
                          Mark Delivered &amp; Hash Docs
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

      {/* 3. Fulfilled Deliveries & Bank Payout Tracker */}
      <section className="card">
        <div className="card-header">
          <div className="card-header-title">
            <h2>3. Delivered Orders &amp; CBE Bank Payout Status</h2>
            <span className="card-subtitle">Track physical inspection, Gate 3 authorization, and off-chain bank settlement references</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Purchase Order</th>
                <th>Supplier</th>
                <th>Amount</th>
                <th>Off-Chain Docs &amp; SHA-256</th>
                <th>Status</th>
                <th>Bank Ref / Proof</th>
              </tr>
            </thead>
            <tbody>
              {deliveredOrPaid.map((po) => (
                <tr key={po.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{po.poNumber}</div>
                    <div className="text-muted">{po.title}</div>
                  </td>
                  <td>{po.supplierName}</td>
                  <td className="amount-cell">{formatEGP(po.approvedAmount)}</td>
                  <td>
                    <div className="mono">{po.invoiceFile}</div>
                    <div className="text-muted mono">SHA-256: {po.evidenceHash ? `${po.evidenceHash.slice(0, 14)}…` : '—'}</div>
                  </td>
                  <td><StatusBadge status={po.status} /></td>
                  <td>
                    {po.bankRef ? (
                      <div className="stack-sm">
                        <span className="mono" style={{ color: 'var(--emerald-700)', fontWeight: 700 }}>{po.bankRef}</span>
                        {po.proof && (
                          <button
                            type="button"
                            className="btn btn-proof"
                            onClick={() =>
                              setActiveProof({
                                ...po.proof,
                                title: `Supplier Payout Proof · ${po.poNumber}`
                              })
                            }
                          >
                            Verified On-Chain ✓
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted">Awaiting Gate 3 payout</span>
                    )}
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
