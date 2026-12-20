import React from 'react';
import { ROLES } from '../data/initialData';
import { useCharity, formatEGP } from '../context/CharityContext';

export default function Navbar() {
  const { role, setRole, ledger, roleBadges, simulateBankSettlement, resetDemo } = useCharity();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">CF</div>
          <div>
            <div className="brand-title">Charity Funding, Budget &amp; Procurement</div>
            <div className="brand-sub">Off-Chain CBE EGP Banking · On-Chain Immutable Audit Layer</div>
          </div>
        </div>

        <nav className="role-switcher" aria-label="Switch Role">
          <span className="role-switcher-label">Switch Role</span>
          {ROLES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`role-tab ${role === item.id ? 'active' : ''}`}
              onClick={() => setRole(item.id)}
            >
              <span>{item.label}</span>
              <span className="role-tab-count">{roleBadges[item.id]}</span>
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="bank-sim-btn"
            onClick={simulateBankSettlement}
            title="Reconcile PSP-verified donations into the CBE Designated Bank Settled Pool (UC-05)"
          >
            <span>Simulate Bank Settlement</span>
            {ledger.pendingSettlementCount > 0 ? (
              <span className="bank-sim-pill">
                +{formatEGP(ledger.pendingSettlementAmount)}
              </span>
            ) : (
              <span className="bank-sim-pill" style={{ background: '#047857' }}>
                Synced
              </span>
            )}
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={resetDemo}
            title="Reset all demo state to initial seeded values"
          >
            Reset Demo
          </button>
        </div>
      </div>
    </header>
  );
}
