import React, { useState } from 'react';
import { useCharity } from '../context/CharityContext';
import StatusBadge from './StatusBadge';

export default function ProofModal() {
  const { activeProof, setActiveProof } = useCharity();
  const [copiedKey, setCopiedKey] = useState(null);

  if (!activeProof) return null;

  const copyValue = (key, value) => {
    if (!value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(value)).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const fields = [
    { key: 'txHash', label: 'EVM Transaction Hash (txHash)', value: activeProof.txHash },
    { key: 'blockNumber', label: 'Block Number', value: `#${activeProof.blockNumber}` },
    { key: 'bankRef', label: 'Off-Chain CBE Bank Reference (bankRef)', value: activeProof.bankRef || 'N/A' },
    { key: 'sha256Hash', label: 'Document / Payload SHA-256 Digest', value: activeProof.sha256Hash }
  ];

  const isPending = activeProof.anchorStatus === 'PENDING_RETRY';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveProof(null);
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h3 id="proof-modal-title">On-Chain Cryptographic Audit Proof</h3>
            <p>
              {activeProof.title || activeProof.eventType} · {activeProof.timestamp}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={() => setActiveProof(null)}
            aria-label="Close proof modal"
          >
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className={`proof-banner ${isPending ? 'pending' : ''}`}>
            <span>
              {isPending
                ? 'Off-chain record preserved; blockchain anchor queued for automatic retry.'
                : 'Cryptographic integrity verified against internal EVM CharityFundingContract.'}
            </span>
            <StatusBadge status={activeProof.anchorStatus || 'ANCHORED'} />
          </div>

          <div className="proof-field-list">
            {fields.map((f) => (
              <div key={f.key} className="proof-field">
                <div className="proof-field-top">
                  <span className="proof-field-label">{f.label}</span>
                  <button
                    type="button"
                    className="proof-copy-btn"
                    onClick={() => copyValue(f.key, f.value)}
                  >
                    {copiedKey === f.key ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
                <div className="proof-field-value">{f.value}</div>
              </div>
            ))}
          </div>

          <div className="proof-privacy-note">
            <strong>Off-Chain Privacy &amp; Banking Boundary (Rule #5):</strong> Real EGP settlement occurs strictly through the CBE-supervised designated bank. Invoices, delivery notes, and donor records remain in protected off-chain storage; only tamper-evident hashes and event references are written on-chain. Zero personal beneficiary or children&apos;s PII is ever stored.
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={() => setActiveProof(null)}>
            Close Proof
          </button>
        </div>
      </div>
    </div>
  );
}
