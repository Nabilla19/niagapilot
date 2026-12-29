// ============================================================================
// NiagaPilot AI - Mock Data
// ============================================================================

import type {
  User,
  Branch,
  Product,
  InventoryItem,
  PurchaseOrder,
  AgentRun,
  TaxSummary,
  DashboardSummary,
  POItem,
  ImportRow,
} from './types';

// ============================================================================
// Users
// ============================================================================

export const MOCK_USERS: User[] = [
  {
    id: 'user-owner',
    name: 'Owner Demo',
    email: 'owner@demo.test',
    role: 'owner',
  },
  {
    id: 'user-cashier',
    name: 'Cashier Demo',
    email: 'cashier@demo.test',
    role: 'cashier',
  },
];

export const MOCK_PASSWORD = 'demo1234';

// ============================================================================
// Branches
// ============================================================================

export const MOCK_BRANCHES: Branch[] = [
  { id: 'branch-a', name: 'Cabang A' },
  { id: 'branch-b', name: 'Cabang B' },
];

// ============================================================================
// Products
// ============================================================================

export const MOCK_PRODUCTS: Product[] = [
  { id: 'prod-01', sku: 'BRS-5KG', name: 'Beras 5 kg', unit: 'karung', price: 75000 },
  { id: 'prod-02', sku: 'MYK-1L', name: 'Minyak goreng 1 L', unit: 'botol', price: 18000 },
  { id: 'prod-03', sku: 'GUL-1KG', name: 'Gula 1 kg', unit: 'kg', price: 15000 },
  { id: 'prod-04', sku: 'TEH-25', name: 'Teh celup', unit: 'box', price: 12000 },
  { id: 'prod-05', sku: 'KOP-100G', name: 'Kopi 100 g', unit: 'bungkus', price: 8000 },
  { id: 'prod-06', sku: 'TPG-1KG', name: 'Tepung terigu 1 kg', unit: 'kg', price: 10000 },
  { id: 'prod-07', sku: 'GRM-250G', name: 'Garam 250 g', unit: 'bungkus', price: 3000 },
  { id: 'prod-08', sku: 'TLR-6PC', name: 'Telur 6 butir', unit: 'pack', price: 14000 },
  { id: 'prod-09', sku: 'SKR-1KG', name: 'Gula pasir 1 kg', unit: 'kg', price: 16000 },
  { id: 'prod-10', sku: 'IND-10PC', name: 'Indomie goreng 10 pcs', unit: 'pack', price: 35000 },
];

// ============================================================================
// Inventory
// ============================================================================

export const MOCK_INVENTORY: InventoryItem[] = [
  // Cabang A
  {
    productId: 'prod-01',
    productName: 'Beras 5 kg',
    branchId: 'branch-a',
    stock: 4,
    reorderPoint: 12,
    avgDailySales: 1.6,
    status: 'KRITIS',
  },
  {
    productId: 'prod-02',
    productName: 'Minyak goreng 1 L',
    branchId: 'branch-a',
    stock: 25,
    reorderPoint: 20,
    avgDailySales: 3.2,
    status: 'AMAN',
  },
  {
    productId: 'prod-03',
    productName: 'Gula 1 kg',
    branchId: 'branch-a',
    stock: 18,
    reorderPoint: 15,
    avgDailySales: 2.5,
    status: 'AMAN',
  },
  {
    productId: 'prod-04',
    productName: 'Teh celup',
    branchId: 'branch-a',
    stock: 8,
    reorderPoint: 10,
    avgDailySales: 1.8,
    status: 'MENIPIS',
  },
  {
    productId: 'prod-05',
    productName: 'Kopi 100 g',
    branchId: 'branch-a',
    stock: 12,
    reorderPoint: 8,
    avgDailySales: null,
    status: 'AMAN',
  },
  {
    productId: 'prod-06',
    productName: 'Tepung terigu 1 kg',
    branchId: 'branch-a',
    stock: 20,
    reorderPoint: 15,
    avgDailySales: 2.1,
    status: 'AMAN',
  },
  {
    productId: 'prod-07',
    productName: 'Garam 250 g',
    branchId: 'branch-a',
    stock: 30,
    reorderPoint: 25,
    avgDailySales: 4.0,
    status: 'AMAN',
  },
  {
    productId: 'prod-08',
    productName: 'Telur 6 butir',
    branchId: 'branch-a',
    stock: 15,
    reorderPoint: 18,
    avgDailySales: 3.5,
    status: 'MENIPIS',
  },
  {
    productId: 'prod-09',
    productName: 'Gula pasir 1 kg',
    branchId: 'branch-a',
    stock: 22,
    reorderPoint: 20,
    avgDailySales: 2.8,
    status: 'AMAN',
  },
  {
    productId: 'prod-10',
    productName: 'Indomie goreng 10 pcs',
    branchId: 'branch-a',
    stock: 10,
    reorderPoint: 12,
    avgDailySales: 2.2,
    status: 'MENIPIS',
  },
  // Cabang B
  {
    productId: 'prod-01',
    productName: 'Beras 5 kg',
    branchId: 'branch-b',
    stock: 15,
    reorderPoint: 12,
    avgDailySales: 1.4,
    status: 'AMAN',
  },
  {
    productId: 'prod-02',
    productName: 'Minyak goreng 1 L',
    branchId: 'branch-b',
    stock: 6,
    reorderPoint: 15,
    avgDailySales: 2.0,
    status: 'KRITIS',
  },
  {
    productId: 'prod-03',
    productName: 'Gula 1 kg',
    branchId: 'branch-b',
    stock: 12,
    reorderPoint: 15,
    avgDailySales: 2.0,
    status: 'MENIPIS',
  },
  {
    productId: 'prod-04',
    productName: 'Teh celup',
    branchId: 'branch-b',
    stock: 5,
    reorderPoint: 10,
    avgDailySales: 1.5,
    status: 'KRITIS',
  },
  {
    productId: 'prod-05',
    productName: 'Kopi 100 g',
    branchId: 'branch-b',
    stock: 18,
    reorderPoint: 8,
    avgDailySales: 1.2,
    status: 'AMAN',
  },
  {
    productId: 'prod-06',
    productName: 'Tepung terigu 1 kg',
    branchId: 'branch-b',
    stock: 25,
    reorderPoint: 15,
    avgDailySales: 1.9,
    status: 'AMAN',
  },
  {
    productId: 'prod-07',
    productName: 'Garam 250 g',
    branchId: 'branch-b',
    stock: 28,
    reorderPoint: 25,
    avgDailySales: 3.8,
    status: 'AMAN',
  },
  {
    productId: 'prod-08',
    productName: 'Telur 6 butir',
    branchId: 'branch-b',
    stock: 20,
    reorderPoint: 18,
    avgDailySales: 3.2,
    status: 'AMAN',
  },
  {
    productId: 'prod-09',
    productName: 'Gula pasir 1 kg',
    branchId: 'branch-b',
    stock: 8,
    reorderPoint: 20,
    avgDailySales: 2.5,
    status: 'KRITIS',
  },
  {
    productId: 'prod-10',
    productName: 'Indomie goreng 10 pcs',
    branchId: 'branch-b',
    stock: 14,
    reorderPoint: 12,
    avgDailySales: 2.0,
    status: 'AMAN',
  },
];

// ============================================================================
// Purchase Orders
// ============================================================================

export const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
  // PO-0012: MENUNGGU_PERSETUJUAN (kas cukup)
  {
    id: 'po-012',
    code: 'PO-0012',
    version: 1,
    vendorName: 'Supplier A',
    courierName: 'Kurir X',
    branchName: 'Cabang A',
    etaDays: 2,
    items: [
      {
        productId: 'prod-01',
        name: 'Beras 5 kg',
        qty: 20,
        unitPrice: 68000,
      },
    ],
    shippingCost: 25000,
    total: 1385000,
    cashAvailable: 4500000,
    status: 'MENUNGGU_PERSETUJUAN',
    stock: 4,
    reorderPoint: 12,
    avgDailySales: 1.6,
    daysUntilEmpty: 2.5,
    supplierOptions: [
      {
        vendorName: 'Supplier A',
        etaDays: 2,
        total: 1385000,
        selected: true,
      },
      {
        vendorName: 'Supplier B',
        etaDays: 2,
        total: 1410000,
        selected: false,
        rejectReason: 'Lebih mahal',
      },
      {
        vendorName: 'Supplier C',
        etaDays: 4,
        total: 1350000,
        selected: false,
        rejectReason: 'Datang setelah stok habis',
      },
    ],
    courierOptions: [
      {
        courierName: 'Kurir X',
        etaDays: 2,
        cost: 25000,
        selected: true,
      },
      {
        courierName: 'Kurir Y',
        etaDays: 1,
        cost: 32000,
        selected: false,
        rejectReason: 'Lebih mahal',
      },
      {
        courierName: 'Kurir Z',
        etaDays: 4,
        cost: 18000,
        selected: false,
        rejectReason: 'Datang setelah stok habis',
      },
    ],
    deferredItems: [],
    agentRunId: 'run-001',
  },
  // PO-0013: MENUNGGU_PERSETUJUAN (kas terbatas)
  {
    id: 'po-013',
    code: 'PO-0013',
    version: 1,
    vendorName: 'Supplier A',
    courierName: 'Kurir X',
    branchName: 'Cabang B',
    etaDays: 2,
    items: [
      {
        productId: 'prod-02',
        name: 'Minyak goreng 1 L',
        qty: 40,
        unitPrice: 16000,
      },
      {
        productId: 'prod-03',
        name: 'Gula 1 kg',
        qty: 20,
        unitPrice: 14000,
      },
    ],
    shippingCost: 25000,
    total: 945000,
    cashAvailable: 1000000,
    status: 'MENUNGGU_PERSETUJUAN',
    stock: 6,
    reorderPoint: 15,
    avgDailySales: 2.0,
    daysUntilEmpty: 3.0,
    supplierOptions: [
      {
        vendorName: 'Supplier A',
        etaDays: 2,
        total: 945000,
        selected: true,
      },
      {
        vendorName: 'Supplier B',
        etaDays: 2,
        total: 970000,
        selected: false,
        rejectReason: 'Lebih mahal',
      },
    ],
    courierOptions: [
      {
        courierName: 'Kurir X',
        etaDays: 2,
        cost: 25000,
        selected: true,
      },
      {
        courierName: 'Kurir Y',
        etaDays: 1,
        cost: 32000,
        selected: false,
        rejectReason: 'Lebih mahal',
      },
    ],
    adjustmentNote: 'Pesanan dikurangi karena kas terbatas',
    deferredItems: ['Teh celup, ditunda ke pesanan berikutnya'],
    agentRunId: 'run-002',
  },
  // PO-0014: TERKIRIM (untuk halaman Stok)
  {
    id: 'po-014',
    code: 'PO-0014',
    version: 1,
    vendorName: 'Supplier B',
    courierName: 'Kurir X',
    branchName: 'Cabang A',
    etaDays: 3,
    items: [
      {
        productId: 'prod-04',
        name: 'Teh celup',
        qty: 15,
        unitPrice: 10500,
      },
    ],
    shippingCost: 20000,
    total: 177500,
    cashAvailable: 4500000,
    status: 'TERKIRIM',
    stock: 8,
    reorderPoint: 10,
    avgDailySales: 1.8,
    daysUntilEmpty: 4.4,
    supplierOptions: [
      {
        vendorName: 'Supplier B',
        etaDays: 3,
        total: 177500,
        selected: true,
      },
    ],
    courierOptions: [
      {
        courierName: 'Kurir X',
        etaDays: 3,
        cost: 20000,
        selected: true,
      },
    ],
    deferredItems: [],
    agentRunId: 'run-003',
  },
];

// ============================================================================
// Agent Runs
// ============================================================================

export const MOCK_AGENT_RUNS: AgentRun[] = [
  {
    id: 'run-001',
    goal: 'Buat pesanan restok untuk Cabang A',
    status: 'SELESAI',
    steps: [
      {
        id: 'step-001-1',
        tool: 'query_pos_sales_velocity',
        title: 'Menganalisis data penjualan',
        inputSummary: 'Cabang A, 14 hari terakhir',
        outputSummary: 'Beras 5 kg: 1,6 unit/hari',
        status: 'SELESAI',
      },
      {
        id: 'step-001-2',
        tool: 'get_stock_levels',
        title: 'Mengecek stok saat ini',
        inputSummary: 'Cabang A, semua produk',
        outputSummary: 'Beras 5 kg: 4 unit (reorder point 12)',
        status: 'SELESAI',
      },
      {
        id: 'step-001-3',
        tool: 'fetch_vendor_catalog_api',
        title: 'Mengambil katalog supplier',
        inputSummary: 'Beras 5 kg, 3 supplier',
        outputSummary: 'Supplier A: Rp68.000, B: Rp70.500, C: Rp67.500',
        status: 'SELESAI',
      },
      {
        id: 'step-001-4',
        tool: 'compare_courier_rates_api',
        title: 'Membandingkan tarif kurir',
        inputSummary: 'Lokasi Cabang A, 3 kurir',
        outputSummary: 'Kurir X: 2 hari Rp25.000, Y: 1 hari Rp32.000, Z: 4 hari Rp18.000',
        status: 'SELESAI',
      },
      {
        id: 'step-001-5',
        tool: 'check_cash_budget',
        title: 'Mengecek kas tersedia',
        inputSummary: 'Cabang A',
        outputSummary: 'Kas tersedia: Rp4.500.000',
        status: 'SELESAI',
      },
      {
        id: 'step-001-6',
        tool: 'create_purchase_order_draft',
        title: 'Membuat draft pesanan',
        inputSummary: 'PO-0012: Supplier A, Kurir X',
        outputSummary: 'Total Rp1.385.000, estimasi tiba 2 hari',
        status: 'SELESAI',
      },
    ],
    poId: 'po-012',
  },
  {
    id: 'run-002',
    goal: 'Buat pesanan restok untuk Cabang B',
    status: 'SELESAI',
    steps: [
      {
        id: 'step-002-1',
        tool: 'query_pos_sales_velocity',
        title: 'Menganalisis data penjualan',
        inputSummary: 'Cabang B, 14 hari terakhir',
        outputSummary: 'Minyak goreng 1 L: 2,0 unit/hari, Gula 1 kg: 2,0 unit/hari',
        status: 'SELESAI',
      },
      {
        id: 'step-002-2',
        tool: 'get_stock_levels',
        title: 'Mengecek stok saat ini',
        inputSummary: 'Cabang B, semua produk',
        outputSummary: 'Minyak: 6 unit, Gula: 12 unit, Teh: 5 unit',
        status: 'SELESAI',
      },
      {
        id: 'step-002-3',
        tool: 'fetch_vendor_catalog_api',
        title: 'Mengambil katalog supplier',
        inputSummary: '3 produk, 2 supplier',
        outputSummary: 'Supplier A lebih murah untuk paket',
        status: 'SELESAI',
      },
      {
        id: 'step-002-4',
        tool: 'compare_courier_rates_api',
        title: 'Membandingkan tarif kurir',
        inputSummary: 'Lokasi Cabang B, 2 kurir',
        outputSummary: 'Kurir X: 2 hari Rp25.000, Y: 1 hari Rp32.000',
        status: 'SELESAI',
      },
      {
        id: 'step-002-5',
        tool: 'check_cash_budget',
        title: 'Mengecek kas tersedia',
        inputSummary: 'Cabang B',
        outputSummary: 'Kas tersedia: Rp1.000.000 (terbatas)',
        status: 'SELESAI',
      },
      {
        id: 'step-002-6',
        tool: 'create_purchase_order_draft',
        title: 'Membuat draft pesanan',
        inputSummary: 'PO-0013: Supplier A, Kurir X, disesuaikan dengan kas',
        outputSummary: 'Total Rp945.000, Teh celup ditunda',
        status: 'SELESAI',
      },
    ],
    poId: 'po-013',
  },
  {
    id: 'run-003',
    goal: 'Buat pesanan restok Teh celup untuk Cabang A',
    status: 'SELESAI',
    steps: [
      {
        id: 'step-003-1',
        tool: 'query_pos_sales_velocity',
        title: 'Menganalisis data penjualan',
        inputSummary: 'Cabang A, Teh celup',
        outputSummary: 'Teh celup: 1,8 unit/hari',
        status: 'SELESAI',
      },
      {
        id: 'step-003-2',
        tool: 'get_stock_levels',
        title: 'Mengecek stok saat ini',
        inputSummary: 'Cabang A, Teh celup',
        outputSummary: 'Teh celup: 8 unit (reorder point 10)',
        status: 'SELESAI',
      },
      {
        id: 'step-003-3',
        tool: 'fetch_vendor_catalog_api',
        title: 'Mengambil katalog supplier',
        inputSummary: 'Teh celup, 1 supplier',
        outputSummary: 'Supplier B: Rp10.500',
        status: 'SELESAI',
      },
      {
        id: 'step-003-4',
        tool: 'compare_courier_rates_api',
        title: 'Membandingkan tarif kurir',
        inputSummary: 'Lokasi Cabang A',
        outputSummary: 'Kurir X: 3 hari Rp20.000',
        status: 'SELESAI',
      },
      {
        id: 'step-003-5',
        tool: 'check_cash_budget',
        title: 'Mengecek kas tersedia',
        inputSummary: 'Cabang A',
        outputSummary: 'Kas tersedia: Rp4.500.000',
        status: 'SELESAI',
      },
      {
        id: 'step-003-6',
        tool: 'create_purchase_order_draft',
        title: 'Membuat draft pesanan',
        inputSummary: 'PO-0014: Supplier B, Kurir X',
        outputSummary: 'Total Rp177.500, estimasi tiba 3 hari',
        status: 'SELESAI',
      },
    ],
    poId: 'po-014',
  },
];

// ============================================================================
// Tax Summary
// ============================================================================

export const MOCK_TAX_SUMMARY: TaxSummary = {
  period: '2026-12',
  version: 1,
  taxpayerType: 'ORANG_PRIBADI',
  applicable: true,
  monthRevenue: 45000000,
  previousCumulative: 480000000,
  cumulative: 525000000,
  taxableBase: 25000000,
  tax: 125000,
  status: 'DRAFT',
};

// ============================================================================
// Dashboard Summary
// ============================================================================

export const MOCK_DASHBOARD: DashboardSummary = {
  monthRevenue: 45000000,
  cashAvailable: 4500000,
  criticalCount: 3,
  pendingCount: 2,
};

// ============================================================================
// Mock State (untuk simulasi perubahan data)
// ============================================================================

export interface MockState {
  currentUser: User | null;
  users: User[];
  branches: Branch[];
  products: Product[];
  inventory: InventoryItem[];
  purchaseOrders: PurchaseOrder[];
  agentRuns: AgentRun[];
  taxSummary: TaxSummary;
  dashboard: DashboardSummary;
  salesHistory: Array<{ branchId: string; items: POItem[]; datetime: string }>;
}

export const createInitialMockState = (): MockState => ({
  currentUser: null,
  users: [...MOCK_USERS],
  branches: [...MOCK_BRANCHES],
  products: [...MOCK_PRODUCTS],
  inventory: [...MOCK_INVENTORY],
  purchaseOrders: [...MOCK_PURCHASE_ORDERS],
  agentRuns: [...MOCK_AGENT_RUNS],
  taxSummary: { ...MOCK_TAX_SUMMARY },
  dashboard: { ...MOCK_DASHBOARD },
  salesHistory: [],
});
