/**
 * Seeded Initial State — Charity Funding, Budget & Procurement System
 *
 * PRIVACY GUARANTEE (Business Rule #5):
 * Strictly institutional & aggregated procurement data only.
 * Zero children's names, photos, medical records, or sensitive personal PII.
 */

export const ROLES = [
  { id: 'donor', label: 'Donor', short: 'Donor' },
  { id: 'institution', label: 'Institution Rep', short: 'Institution' },
  { id: 'approver', label: 'Financial Approver', short: 'Approver' },
  { id: 'supplier', label: 'Supplier', short: 'Supplier' }
];

export const PREAPPROVED_SUPPLIERS = [
  {
    id: 'SUP-01',
    name: 'Al-Wadi Institutional Foods LLC',
    taxRegNumber: 'EG-TAX-402-881-904',
    bankIban: 'EG190002004100000991244500112',
    category: 'Dry Pantry & Institutional Kitchen Supplies'
  },
  {
    id: 'SUP-02',
    name: 'Delta Facility Engineering Co.',
    taxRegNumber: 'EG-TAX-518-220-317',
    bankIban: 'EG740010008800000334918200450',
    category: 'HVAC, Solar Heating & Electrical Safety'
  },
  {
    id: 'SUP-03',
    name: 'Nile Educational Supplies',
    taxRegNumber: 'EG-TAX-309-641-775',
    bankIban: 'EG520003001900000772814000809',
    category: 'Stationery, Classroom & Dormitory Kits'
  }
];

export const INITIAL_STATE = {
  campaign: {
    id: 'CMP-2026-01',
    title: 'Al-Amal Residential Child-Care Home — 2026 Facility & Essentials Fund',
    institutionName: 'Al-Amal Care Institution (Cairo, Egypt)',
    summary:
      'Transparent institutional funding for dry food pantry operations, clean hot-water infrastructure, classroom bulk stationery, and dormitory safety upgrades. All EGP funds settle exclusively in the CBE-supervised designated charity bank account; blockchain stores cryptographic audit proofs only.',
    fundingGoal: 500000,
    status: 'ACTIVE',
    designatedBank: {
      bankName: 'National Bank of Egypt (NBE)',
      branch: 'Zamalek Corporate Branch, Cairo',
      swiftBic: 'NBEGEGCX',
      iban: 'EG380003001240000189452100014',
      cbeSupervised: true
    },
    milestones: [
      {
        id: 'MS-01',
        title: 'Dry Food Pantry Bulk Restock (12-Week Cycle)',
        description: 'Institutional dry goods, grains, and kitchen staples delivered and reconciled.',
        status: 'COMPLETED',
        progressPct: 100,
        updatedAt: '2026-04-10 14:32 EET'
      },
      {
        id: 'MS-02',
        title: 'Solar Water Heating & Clean Filtration Upgrade',
        description: 'Commercial-grade solar thermal array and filtration maintenance across facility wings.',
        status: 'IN_PROGRESS',
        progressPct: 65,
        updatedAt: '2026-04-14 11:18 EET'
      },
      {
        id: 'MS-03',
        title: 'Academic Term Stationery & Classroom Bulk Kits',
        description: 'Aggregated bulk notebooks, desks, and instructional kits for institutional study halls.',
        status: 'IN_PROGRESS',
        progressPct: 30,
        updatedAt: '2026-04-15 09:45 EET'
      },
      {
        id: 'MS-04',
        title: 'Dormitory LED Lighting & Seasonal Bedding Maintenance',
        description: 'Energy-efficient lighting retrofit and bulk textile replenishment.',
        status: 'PLANNED',
        progressPct: 10,
        updatedAt: '2026-04-12 16:05 EET'
      }
    ]
  },

  donations: [
    {
      id: 'DON-2026-001',
      donorName: 'Dr. Karim El-Sayed',
      donorIban: 'EG410010002200000412008900101',
      amount: 150000,
      pspTransactionRef: 'PSP-PAY-884120',
      pspVerified: true,
      bankSettled: true,
      bankRef: 'CBE-IN-20260401-8841',
      donatedAt: '2026-04-01 10:14 EET',
      settledAt: '2026-04-02 09:05 EET',
      proof: {
        eventType: 'DonationVerifiedEvent',
        txHash: '0x94c1f08e3b21a6d4910e557ab82d44e19c30a7f6d82b1e0c4a918e3b71d0f2a1',
        blockNumber: 1842105,
        bankRef: 'CBE-IN-20260401-8841',
        sha256Hash: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
        anchorStatus: 'ANCHORED',
        timestamp: '2026-04-01 10:14 EET'
      }
    },
    {
      id: 'DON-2026-002',
      donorName: 'Nile Tech Philanthropy Fund',
      donorIban: 'EG880003005100000628194000319',
      amount: 120000,
      pspTransactionRef: 'PSP-PAY-910455',
      pspVerified: true,
      bankSettled: true,
      bankRef: 'CBE-IN-20260405-9104',
      donatedAt: '2026-04-05 13:40 EET',
      settledAt: '2026-04-06 10:20 EET',
      proof: {
        eventType: 'DonationVerifiedEvent',
        txHash: '0x3b72d4c9a10e84f26b3d59c01a84e7f12d60c3b9e84a71c5f029d3a68e1b4c77',
        blockNumber: 1842318,
        bankRef: 'CBE-IN-20260405-9104',
        sha256Hash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
        anchorStatus: 'ANCHORED',
        timestamp: '2026-04-05 13:40 EET'
      }
    },
    {
      id: 'DON-2026-003',
      donorName: 'Eng. Salma Mansour',
      donorIban: 'EG270002001500000554091200772',
      amount: 45000,
      pspTransactionRef: 'PSP-PAY-942811',
      pspVerified: true,
      bankSettled: false,
      bankRef: null,
      donatedAt: '2026-04-16 11:22 EET',
      settledAt: null,
      proof: {
        eventType: 'DonationVerifiedEvent',
        txHash: '0x71e9b5a0c482f1d6390b2a8e5c41f7d90e3a62b4c815d7f3a90e2c64b81f5d32',
        blockNumber: 1842990,
        bankRef: 'Pending CBE Bank Settlement',
        sha256Hash: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
        anchorStatus: 'PENDING_RETRY',
        timestamp: '2026-04-16 11:22 EET'
      }
    }
  ],

  budgets: [
    {
      id: 'BDG-2026-01',
      title: 'Q2 Facility Essentials, Dry Pantry & Classroom Operations',
      category: 'Operations & Essential Supplies',
      milestoneId: 'MS-02',
      allocatedAmount: 180000,
      status: 'APPROVED',
      proposedAt: '2026-04-06 11:15 EET',
      reviewedAt: '2026-04-06 15:40 EET',
      approverComments: 'Verified against settled CBE pool (270,000 EGP). Approved under Gate 1.',
      proof: {
        eventType: 'BudgetApprovedEvent',
        txHash: '0x5a04e2d7b19c63f8041d2e9b7a5c30f18e42d6a9b10c7e53f28a4d91c6e0b315',
        blockNumber: 1842410,
        bankRef: 'POOL-CAP-180000-EGP',
        sha256Hash: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
        anchorStatus: 'ANCHORED',
        timestamp: '2026-04-06 15:40 EET'
      }
    },
    {
      id: 'BDG-2026-02',
      title: 'Dormitory LED Retrofit & Seasonal Bedding Replenishment',
      category: 'Facility Maintenance',
      milestoneId: 'MS-04',
      allocatedAmount: 60000,
      status: 'PROPOSED',
      proposedAt: '2026-04-16 09:30 EET',
      reviewedAt: null,
      approverComments: '',
      proof: null
    }
  ],

  purchaseRequests: [
    {
      id: 'PR-2026-001',
      poNumber: 'PO-2026-001',
      budgetId: 'BDG-2026-01',
      milestoneId: 'MS-01',
      title: 'Nutritious Dry Food Pantry Bulk Restock (12-Week Institutional Supply)',
      estimatedAmount: 68000,
      quotedAmount: 65000,
      approvedAmount: 65000,
      supplierId: 'SUP-01',
      supplierName: 'Al-Wadi Institutional Foods LLC',
      supplierIban: 'EG190002004100000991244500112',
      status: 'PAID',
      deliveryConfirmed: true,
      discrepancyNote: '',
      approverComments: 'Quotation validated against remaining budget; evidence & delivery verified.',
      invoiceFile: 'INV-WADI-2026-088.pdf',
      deliveryNoteFile: 'DN-WADI-088-SIGNED.pdf',
      evidenceHash: 'a3f8c219e4b7d60198f3a5c7e2d1b4f890a6c3e7d2b5f1a8c4e9d0b3a6f2e912',
      evidenceVerified: true,
      bankRef: 'CBE-OUT-20260410-4421',
      paidAt: '2026-04-10 14:30 EET',
      proof: {
        eventType: 'SettlementRecordedEvent',
        txHash: '0xc8e4a19f7d30b526a1f9c04e82d3b715f90a2c6e4b81d3f5a07c9e21b4d8f603',
        blockNumber: 1842744,
        bankRef: 'CBE-OUT-20260410-4421',
        sha256Hash: 'a3f8c219e4b7d60198f3a5c7e2d1b4f890a6c3e7d2b5f1a8c4e9d0b3a6f2e912',
        anchorStatus: 'ANCHORED',
        timestamp: '2026-04-10 14:30 EET'
      }
    },
    {
      id: 'PR-2026-002',
      poNumber: 'PO-2026-002',
      budgetId: 'BDG-2026-01',
      milestoneId: 'MS-02',
      title: 'Solar Water Heater Maintenance & Commercial Filtration Unit',
      estimatedAmount: 50000,
      quotedAmount: 48000,
      approvedAmount: 48000,
      supplierId: 'SUP-02',
      supplierName: 'Delta Facility Engineering Co.',
      supplierIban: 'EG740010008800000334918200450',
      status: 'EVIDENCE_SUBMITTED',
      deliveryConfirmed: true,
      discrepancyNote: '',
      approverComments: 'Gate 2 approved; awaiting Gate 3 evidence review & bank payout authorization.',
      invoiceFile: 'INV-DELTA-2026-119.pdf',
      deliveryNoteFile: 'DN-DELTA-408-SIGNED.pdf',
      evidenceHash: '7b91e4a2c8f0d356b1e9a4c7f2d0b8e5a3c6f1d9b4e2a7c0f8d3b5e1a9c2c402',
      evidenceVerified: true,
      bankRef: null,
      paidAt: null,
      proof: {
        eventType: 'EvidenceAnchoredEvent',
        txHash: '0x2d8b6f1a9c40e375b8a2f1d6c90e4b3a7f5d2c8e1a6b9f04d3c7e2a5b8f1094e',
        blockNumber: 1842891,
        bankRef: 'Awaiting Gate 3 Bank Transfer',
        sha256Hash: '7b91e4a2c8f0d356b1e9a4c7f2d0b8e5a3c6f1d9b4e2a7c0f8d3b5e1a9c2c402',
        anchorStatus: 'ANCHORED',
        timestamp: '2026-04-14 11:15 EET'
      }
    },
    {
      id: 'PR-2026-003',
      poNumber: 'PO-2026-003',
      budgetId: 'BDG-2026-01',
      milestoneId: 'MS-02',
      title: 'Stainless Commercial Kitchen Hygiene & Prep Equipment',
      estimatedAmount: 24000,
      quotedAmount: 22000,
      approvedAmount: 22000,
      supplierId: 'SUP-01',
      supplierName: 'Al-Wadi Institutional Foods LLC',
      supplierIban: 'EG190002004100000991244500112',
      status: 'DELIVERED_PENDING_INSPECTION',
      deliveryConfirmed: false,
      discrepancyNote: '',
      approverComments: 'PO issued. Supplier delivered; pending Institution physical inspection (UC-19).',
      invoiceFile: 'INV-WADI-2026-205.pdf',
      deliveryNoteFile: 'DN-WADI-205.pdf',
      evidenceHash: '9e2c4b7f1a8d5036e9b2c4f7a1d8e3b6c0f5a9d2e7b4c1f8a3d6e0b9c2f4d118',
      evidenceVerified: true,
      bankRef: null,
      paidAt: null,
      proof: {
        eventType: 'PurchaseOrderSubmittedEvent',
        txHash: '0x6f1a9c3e8b20d475a9e1c3f8b2d0a6e4c7f9b1d3a5e8c0f2b4d7a9e1c3f5b802',
        blockNumber: 1842920,
        bankRef: 'Awaiting Delivery Confirmation',
        sha256Hash: '9e2c4b7f1a8d5036e9b2c4f7a1d8e3b6c0f5a9d2e7b4c1f8a3d6e0b9c2f4d118',
        anchorStatus: 'ANCHORED',
        timestamp: '2026-04-15 10:08 EET'
      }
    },
    {
      id: 'PR-2026-004',
      poNumber: null,
      budgetId: 'BDG-2026-01',
      milestoneId: 'MS-03',
      title: 'School Stationery & Classroom Supplies Bulk Kit (2026 Term)',
      estimatedAmount: 30000,
      quotedAmount: 28500,
      approvedAmount: null,
      supplierId: 'SUP-03',
      supplierName: 'Nile Educational Supplies',
      supplierIban: 'EG520003001900000772814000809',
      status: 'QUOTED',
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
    },
    {
      id: 'PR-2026-005',
      poNumber: null,
      budgetId: 'BDG-2026-01',
      milestoneId: 'MS-04',
      title: 'Dormitory Corridor Emergency LED Lighting Upgrade',
      estimatedAmount: 15000,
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
    }
  ],

  auditTrail: [
    {
      id: 'AUD-1006',
      timestamp: '2026-04-16 11:22 EET',
      eventType: 'DonationVerifiedEvent',
      reference: 'DON-2026-003 (45,000 EGP)',
      actor: 'ApplicationBackend / PSP',
      anchorStatus: 'PENDING_RETRY',
      txHash: '0x71e9b5a0c482f1d6390b2a8e5c41f7d90e3a62b4c815d7f3a90e2c64b81f5d32',
      blockNumber: 1842990,
      bankRef: 'Pending CBE Bank Settlement',
      sha256Hash: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35'
    },
    {
      id: 'AUD-1005',
      timestamp: '2026-04-15 10:08 EET',
      eventType: 'PurchaseOrderSubmittedEvent',
      reference: 'PO-2026-003 (22,000 EGP)',
      actor: 'InstitutionRep / SmartContract',
      anchorStatus: 'ANCHORED',
      txHash: '0x6f1a9c3e8b20d475a9e1c3f8b2d0a6e4c7f9b1d3a5e8c0f2b4d7a9e1c3f5b802',
      blockNumber: 1842920,
      bankRef: 'Awaiting Delivery Confirmation',
      sha256Hash: '9e2c4b7f1a8d5036e9b2c4f7a1d8e3b6c0f5a9d2e7b4c1f8a3d6e0b9c2f4d118'
    },
    {
      id: 'AUD-1004',
      timestamp: '2026-04-14 11:15 EET',
      eventType: 'EvidenceAnchoredEvent',
      reference: 'PO-2026-002 (INV-DELTA-2026-119.pdf)',
      actor: 'ApplicationBackend / SmartContract',
      anchorStatus: 'ANCHORED',
      txHash: '0x2d8b6f1a9c40e375b8a2f1d6c90e4b3a7f5d2c8e1a6b9f04d3c7e2a5b8f1094e',
      blockNumber: 1842891,
      bankRef: 'Awaiting Gate 3 Bank Transfer',
      sha256Hash: '7b91e4a2c8f0d356b1e9a4c7f2d0b8e5a3c6f1d9b4e2a7c0f8d3b5e1a9c2c402'
    },
    {
      id: 'AUD-1003',
      timestamp: '2026-04-10 14:30 EET',
      eventType: 'SettlementRecordedEvent',
      reference: 'PO-2026-001 (65,000 EGP · CBE-OUT-20260410-4421)',
      actor: 'FinancialApprover / DesignatedBank',
      anchorStatus: 'ANCHORED',
      txHash: '0xc8e4a19f7d30b526a1f9c04e82d3b715f90a2c6e4b81d3f5a07c9e21b4d8f603',
      blockNumber: 1842744,
      bankRef: 'CBE-OUT-20260410-4421',
      sha256Hash: 'a3f8c219e4b7d60198f3a5c7e2d1b4f890a6c3e7d2b5f1a8c4e9d0b3a6f2e912'
    },
    {
      id: 'AUD-1002',
      timestamp: '2026-04-06 15:40 EET',
      eventType: 'BudgetApprovedEvent',
      reference: 'BDG-2026-01 (180,000 EGP Cap)',
      actor: 'FinancialApprover (Gate 1)',
      anchorStatus: 'ANCHORED',
      txHash: '0x5a04e2d7b19c63f8041d2e9b7a5c30f18e42d6a9b10c7e53f28a4d91c6e0b315',
      blockNumber: 1842410,
      bankRef: 'POOL-CAP-180000-EGP',
      sha256Hash: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d'
    },
    {
      id: 'AUD-1001',
      timestamp: '2026-04-05 13:40 EET',
      eventType: 'DonationVerifiedEvent',
      reference: 'DON-2026-002 (120,000 EGP)',
      actor: 'ApplicationBackend / PSP',
      anchorStatus: 'ANCHORED',
      txHash: '0x3b72d4c9a10e84f26b3d59c01a84e7f12d60c3b9e84a71c5f029d3a68e1b4c77',
      blockNumber: 1842318,
      bankRef: 'CBE-IN-20260405-9104',
      sha256Hash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b'
    }
  ]
};
