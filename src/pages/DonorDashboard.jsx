import React, { useState } from 'react';
import { useCharity, formatEGP } from '../context/CharityContext';
import StatusBadge from '../components/StatusBadge';

/**
 * Role 1: Donor Read-Only Dashboard + Mock EGP PSP Checkout
 * Privacy & UX Rule: Keep raw hashes strictly hidden from the main dashboard.
 * Donors inspect proofs via the clean "Verified On-Chain ✓" ProofModal.
 */
export default function DonorDashboard() {
  const { campaign, donations, purchaseRequests, ledger, makeDonation, setActiveProof } = useCharity();

  const [donorName, setDonorName] = useState('Mona Abdelrahman');
  const [donorIban, setDonorIban] = useState('EG630003004400000815293000210');
  const [amount, setAmount] = useState('35000');

  const paidSettlements = purchaseRequests.filter((pr) => pr.status === 'PAID');
  const pspPct = Math.min(100, (ledger.pspRaised / campaign.fundingGoal) * 100);
  const settledPct = Math.min(100, (ledger.settledPool / campaign.fundingGoal) * 100);

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = makeDonation({ donorName, donorIban, amount });
    if (ok) {
      setAmount('25000');
    }
  };

  return (
    <div className="stack-lg">
      {/* Role Header */}
      <section className="role-banner">
        <div>
          <div className="role-banner-eyebrow">Actor 1 · Donor Read-Only Portal [UC-01, UC-02, UC-06]</div>
          <h1>{campaign.title}</h1>
          <p>{campaign.summary}</p>
        </div>
        <div className="role-meta-pill">
          <span>Institution: <strong>{campaign.institutionName}</strong></span>
          <span>Transparency Mode: <strong>Event-Indexed Read-Only View</strong></span>
        </div>
      </section>

      {/* Campaign Overview + Mock EGP Donation Checkout */}
      <div className="grid-2">
        {/* Left: Campaign Funding Status & Designated Bank Account */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>Campaign Funding &amp; CBE Bank Settlement Status</h2>
              <span className="card-subtitle">
                PSP payment confirmation and bank settlement are tracked separately (Rule #1 &amp; Rule #4)
              </span>
            </div>
            <StatusBadge status="BANK_SETTLED" />
          </div>

          <div className="card-body">
            <div className="row-between" style={{ marginBottom: 8 }}>
              <span className="text-muted">
                Funding Goal: <strong style={{ color: 'var(--slate-900)' }}>{formatEGP(campaign.fundingGoal)}</strong>
              </span>
              <span className="text-muted">
                <strong style={{ color: 'var(--teal-900)' }}>{settledPct.toFixed(1)}%</strong> Bank-Settled ·{' '}
                <strong style={{ color: 'var(--blue-700)' }}>{pspPct.toFixed(1)}%</strong> PSP-Raised
              </span>
            </div>

            <div className="progress-track" role="img" aria-label="PSP raised versus bank settled progress">
              <div className="progress-fill-psp" style={{ width: `${pspPct}%` }} />
              <div className="progress-fill-settled" style={{ width: `${settledPct}%` }} />
            </div>

            <div className="campaign-metrics">
              <div className="metric-box">
                <div className="metric-label">Funding Goal</div>
                <div className="metric-value">{formatEGP(campaign.fundingGoal)}</div>
                <div className="metric-sub">2026 Institutional Target</div>
              </div>

              <div className="metric-box">
                <div className="metric-label">PSP-Raised Total</div>
                <div className="metric-value" style={{ color: 'var(--blue-700)' }}>
                  {formatEGP(ledger.pspRaised)}
                </div>
                <div className="metric-sub">
                  {ledger.pendingSettlementAmount > 0
                    ? `${formatEGP(ledger.pendingSettlementAmount)} awaiting CBE clearing`
                    : 'All PSP receipts settled'}
                </div>
              </div>

              <div className="metric-box">
                <div className="metric-label">Bank-Settled Pool</div>
                <div className="metric-value" style={{ color: 'var(--teal-900)' }}>
                  {formatEGP(ledger.settledPool)}
                </div>
                <div className="metric-sub">Budget-eligible funds only</div>
              </div>
            </div>

            {/* Charity Designated CBE Bank Account */}
            <div className="bank-account-box">
              <div>
                <div className="text-muted" style={{ fontWeight: 700, color: 'var(--teal-900)' }}>
                  Designated Charity Bank Account (CBE-Supervised)
                </div>
                <div className="bank-account-iban">{campaign.designatedBank.iban}</div>
                <div className="text-muted">
                  {campaign.designatedBank.bankName} · {campaign.designatedBank.branch} · SWIFT:{' '}
                  <span className="mono">{campaign.designatedBank.swiftBic}</span>
                </div>
              </div>
              <StatusBadge status="ANCHORED" />
            </div>

            <div className="privacy-callout" style={{ marginTop: 14 }}>
              <strong>Privacy Protection:</strong> Donor dashboards display aggregated institutional milestones and verified supplier payouts only. No beneficiary names, photos, medical records, or raw smart-contract hashes clutter this view.
            </div>
          </div>
        </section>

        {/* Right: Mock EGP Donation Form (PSP Callback Simulation) */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>Make an EGP Campaign Donation [UC-02, UC-03]</h2>
              <span className="card-subtitle">
                Simulates signed PSP payment callback + parallel off-chain DB &amp; on-chain proof anchoring
              </span>
            </div>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit} className="stack-md">
              <div className="form-field">
                <label className="form-label" htmlFor="donor-name">Donor Full Name / Organization</label>
                <input
                  id="donor-name"
                  className="form-input"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="e.g., Mona Abdelrahman"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="donor-iban">Donor Bank Account IBAN (Egypt EGP)</label>
                <input
                  id="donor-iban"
                  className="form-input mono"
                  value={donorIban}
                  onChange={(e) => setDonorIban(e.target.value)}
                  placeholder="EG..."
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="donor-amount">Donation Amount (EGP)</label>
                <input
                  id="donor-amount"
                  type="number"
                  min="100"
                  step="500"
                  className="form-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
                <div className="row-gap" style={{ marginTop: 6 }}>
                  {[15000, 35000, 75000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setAmount(String(preset))}
                    >
                      {formatEGP(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rule-callout">
                <strong>Rule #4 Separation:</strong> Submitting verifies payment via PSP immediately and anchors proof on-chain, but funds remain <em>PSP Verified (Unsettled)</em> until reconciled via <strong>Simulate Bank Settlement</strong> in the top navbar.
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px 16px' }}>
                Verify PSP Payment &amp; Donate {Number(amount) > 0 ? formatEGP(amount) : ''}
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Embedded Campaign Milestone Progress Bars */}
      <section className="card">
        <div className="card-header">
          <div className="card-header-title">
            <h2>Institutional Campaign Milestones [UC-07 · Event-Indexed Progress]</h2>
            <span className="card-subtitle">
              Real-time progress synced from Application Backend database &amp; smart contract milestone events
            </span>
          </div>
        </div>
        <div className="card-body">
          <div className="grid-2">
            {campaign.milestones.map((ms) => (
              <div key={ms.id} className="milestone-item">
                <div className="milestone-header">
                  <span className="milestone-title">{ms.title}</span>
                  <StatusBadge status={ms.status} />
                </div>
                <p className="text-muted" style={{ marginBottom: 8 }}>{ms.description}</p>
                <div className="progress-track">
                  <div className="progress-fill-emerald" style={{ width: `${ms.progressPct}%` }} />
                </div>
                <div className="milestone-meta">
                  <span><strong>{ms.progressPct}%</strong> complete</span>
                  <span>Updated: {ms.updatedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Read-Only Donation History & Verified Paid Supplier Settlements */}
      <div className="grid-2">
        {/* Read-Only Donation History */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>Read-Only Donation History [UC-06]</h2>
              <span className="card-subtitle">
                Raw hashes hidden for clarity — click &quot;Verified On-Chain ✓&quot; to inspect proof
              </span>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Donation</th>
                  <th>Amount</th>
                  <th>Settlement</th>
                  <th>Audit Proof</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{d.donorName}</div>
                      <div className="text-muted">{d.id} · {d.donatedAt}</div>
                    </td>
                    <td className="amount-cell">{formatEGP(d.amount)}</td>
                    <td>
                      <StatusBadge status={d.bankSettled ? 'BANK_SETTLED' : 'PSP_VERIFIED'} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-proof"
                        onClick={() =>
                          setActiveProof({
                            ...d.proof,
                            title: `Donation Proof · ${d.id} (${formatEGP(d.amount)})`
                          })
                        }
                      >
                        Verified On-Chain ✓
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Read-Only Paid Supplier Settlements */}
        <section className="card">
          <div className="card-header">
            <div className="card-header-title">
              <h2>Paid Supplier Settlements [UC-28 · Public Transparency]</h2>
              <span className="card-subtitle">
                Only orders that passed physical delivery, SHA-256 evidence check &amp; Gate 3 bank transfer appear here
              </span>
            </div>
          </div>
          <div className="table-wrap">
            {paidSettlements.length === 0 ? (
              <div className="card-body">
                <div className="empty-state">No supplier settlements have been paid yet.</div>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Procurement Item</th>
                    <th>Paid (EGP)</th>
                    <th>Status</th>
                    <th>Audit Proof</th>
                  </tr>
                </thead>
                <tbody>
                  {paidSettlements.map((po) => (
                    <tr key={po.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{po.title}</div>
                        <div className="text-muted">
                          {po.poNumber} · {po.supplierName} · {po.paidAt}
                        </div>
                      </td>
                      <td className="amount-cell">{formatEGP(po.approvedAmount)}</td>
                      <td>
                        <StatusBadge status="PAID" />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-proof"
                          onClick={() =>
                            setActiveProof({
                              ...po.proof,
                              title: `Supplier Settlement Proof · ${po.poNumber} (${formatEGP(po.approvedAmount)})`
                            })
                          }
                        >
                          Verified On-Chain ✓
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
