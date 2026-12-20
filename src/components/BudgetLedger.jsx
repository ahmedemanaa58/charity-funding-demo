import React from 'react';
import { useCharity, formatEGP } from '../context/CharityContext';

/**
 * Live 4-State Budget Ledger KPI Bar (displayed on Institution & Approver portals)
 * Enforces zero double-counting:
 *   Allocated = Committed + Paid + Available
 *   Available = Allocated - Committed - Paid
 */
export default function BudgetLedger() {
  const { ledger } = useCharity();
  const base = Math.max(1, ledger.settledPool);

  const paidPct = Math.min(100, (ledger.paid / base) * 100);
  const committedPct = Math.min(100 - paidPct, (ledger.committed / base) * 100);
  const availablePct = Math.min(100 - paidPct - committedPct, (Math.max(0, ledger.available) / base) * 100);
  const unallocPct = Math.max(0, 100 - paidPct - committedPct - availablePct);

  return (
    <section className="ledger-shell" aria-label="4-State Budget Ledger">
      <div className="ledger-top">
        <div className="ledger-title-group">
          <span className="ledger-title">Live 4-State Financial Budget Ledger</span>
          <span className="ledger-tag">Off-Chain CBE EGP Accounting · Zero Double-Counting</span>
        </div>
        <div className="ledger-formula">
          Available = Allocated ({formatEGP(ledger.allocated)}) - Committed ({formatEGP(ledger.committed)}) - Paid ({formatEGP(ledger.paid)})
        </div>
      </div>

      <div className="ledger-kpi-grid">
        <div className="ledger-kpi kpi-settled">
          <span className="ledger-kpi-label">1. Settled Pool (CBE)</span>
          <span className="ledger-kpi-value">{formatEGP(ledger.settledPool)}</span>
          <span className="ledger-kpi-sub">
            {ledger.pendingSettlementAmount > 0
              ? `+${formatEGP(ledger.pendingSettlementAmount)} pending PSP`
              : 'All PSP donations bank-settled'}
          </span>
        </div>

        <div className="ledger-kpi kpi-allocated">
          <span className="ledger-kpi-label">2. Allocated (Gate 1)</span>
          <span className="ledger-kpi-value">{formatEGP(ledger.allocated)}</span>
          <span className="ledger-kpi-sub">
            Unallocated pool: {formatEGP(ledger.unallocatedSettled)}
          </span>
        </div>

        <div className="ledger-kpi kpi-committed">
          <span className="ledger-kpi-label">3. Committed (Active POs)</span>
          <span className="ledger-kpi-value">{formatEGP(ledger.committed)}</span>
          <span className="ledger-kpi-sub">Issued / Delivered / Evidence POs</span>
        </div>

        <div className="ledger-kpi kpi-paid">
          <span className="ledger-kpi-label">4. Paid (Bank Settled)</span>
          <span className="ledger-kpi-value">{formatEGP(ledger.paid)}</span>
          <span className="ledger-kpi-sub">Moved out of Committed upon payout</span>
        </div>

        <div className="ledger-kpi kpi-available">
          <span className="ledger-kpi-label">5. Available (Remaining)</span>
          <span className="ledger-kpi-value">{formatEGP(ledger.available)}</span>
          <span className="ledger-kpi-sub">Strictly Allocated - Committed - Paid</span>
        </div>
      </div>

      <div className="ledger-bar-section">
        <div className="ledger-bar-track" role="img" aria-label="Settled Pool Allocation Breakdown">
          <div className="ledger-seg seg-paid" style={{ width: `${paidPct}%` }} />
          <div className="ledger-seg seg-committed" style={{ width: `${committedPct}%` }} />
          <div className="ledger-seg seg-available" style={{ width: `${availablePct}%` }} />
          <div className="ledger-seg seg-unallocated" style={{ width: `${unallocPct}%` }} />
        </div>
        <div className="ledger-bar-legend">
          <div className="ledger-legend-items">
            <span className="ledger-legend-item">
              <span className="ledger-swatch" style={{ background: '#34d399' }} /> Paid ({paidPct.toFixed(0)}%)
            </span>
            <span className="ledger-legend-item">
              <span className="ledger-swatch" style={{ background: '#fbbf24' }} /> Committed ({committedPct.toFixed(0)}%)
            </span>
            <span className="ledger-legend-item">
              <span className="ledger-swatch" style={{ background: '#2dd4bf' }} /> Available Allocated ({availablePct.toFixed(0)}%)
            </span>
            <span className="ledger-legend-item">
              <span className="ledger-swatch" style={{ background: 'rgba(186,230,253,0.45)' }} /> Unallocated Settled ({unallocPct.toFixed(0)}%)
            </span>
          </div>
          <span>Rule #1: Only CBE Bank-Settled funds enter the Settled Pool</span>
        </div>
      </div>
    </section>
  );
}
