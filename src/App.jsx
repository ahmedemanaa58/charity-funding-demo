import React from 'react';
import { CharityProvider, useCharity } from './context/CharityContext';
import Navbar from './components/Navbar';
import ProofModal from './components/ProofModal';
import Toast from './components/Toast';
import DonorDashboard from './pages/DonorDashboard';
import InstitutionPortal from './pages/InstitutionPortal';
import ApproverPortal from './pages/ApproverPortal';
import SupplierPortal from './pages/SupplierPortal';

function WorkspaceRouter() {
  const { role } = useCharity();

  const renderPage = () => {
    switch (role) {
      case 'institution':
        return <InstitutionPortal />;
      case 'approver':
        return <ApproverPortal />;
      case 'supplier':
        return <SupplierPortal />;
      case 'donor':
      default:
        return <DonorDashboard />;
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-container">
        <div className="demo-strip" style={{ marginBottom: 18 }}>
          <span>
            <strong>3-Minute Guided Flow:</strong> 1) Donate EGP as <em>Donor</em> &rarr; 2) Click{' '}
            <em>Simulate Bank Settlement</em> &rarr; 3) Propose Budget / Create PR in <em>Institution Rep</em> &rarr; 4) Submit Quote in{' '}
            <em>Supplier</em> &rarr; 5) Approve Gates 1 &amp; 2 in <em>Approver</em> &rarr; 6) Issue PO &amp; Confirm Delivery &rarr; 7) Authorize Gate 3 Payout &amp; Verify On-Chain ✓.
          </span>
        </div>
        {renderPage()}
      </main>
      <footer className="app-footer">
        Charity Funding, Budget &amp; Procurement Management System · Graduation Project UI/UX Demo · Off-Chain CBE EGP Banking &amp; Internal EVM Audit Layer · Zero Personal Beneficiary PII
      </footer>
      <ProofModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <CharityProvider>
      <WorkspaceRouter />
    </CharityProvider>
  );
}
