// ============================================================================
// NiagaPilot AI - API Layer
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
  CartItem,
  ImportRow,
  POItem,
} from './types';
import { ApiError } from './types';
import { createInitialMockState, type MockState, MOCK_USERS } from './mock';

// ============================================================================
// Mock State Management
// ============================================================================

let mockState: MockState = createInitialMockState();

// Auto-login owner untuk development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  mockState.currentUser = MOCK_USERS[0]; // owner@demo.test
}

// Helper: simulasi delay network
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper: cek environment variable untuk simulasi gagal
const shouldFail = () => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_MOCK_FAIL === '1';
  }
  return false;
};

// Helper: throw error jika mode gagal
const checkFailMode = () => {
  if (shouldFail()) {
    throw new ApiError('NETWORK', 'Simulasi kegagalan jaringan');
  }
};

// ============================================================================
// Authentication
// ============================================================================

export async function login(email: string, password: string): Promise<User> {
  await delay(500);
  checkFailMode();

  const user = mockState.users.find((u) => u.email === email);
  if (!user || password !== 'demo1234') {
    throw new ApiError('INVALID', 'Email atau kata sandi salah');
  }

  mockState.currentUser = user;
  return user;
}

export async function logout(): Promise<void> {
  await delay(500);
  checkFailMode();
  mockState.currentUser = null;
}

export async function getCurrentUser(): Promise<User | null> {
  await delay(500);
  checkFailMode();
  return mockState.currentUser;
}

// ============================================================================
// Master Data
// ============================================================================

export async function getBranches(): Promise<Branch[]> {
  await delay(500);
  checkFailMode();
  return [...mockState.branches];
}

export async function getProducts(): Promise<Product[]> {
  await delay(500);
  checkFailMode();
  return [...mockState.products];
}

export async function getDashboard(): Promise<DashboardSummary> {
  await delay(500);
  checkFailMode();
  return { ...mockState.dashboard };
}

// ============================================================================
// Inventory
// ============================================================================

export async function getInventory(branchId: string): Promise<InventoryItem[]> {
  await delay(500);
  checkFailMode();

  const branch = mockState.branches.find((b) => b.id === branchId);
  if (!branch) {
    throw new ApiError('NOT_FOUND', 'Cabang tidak ditemukan');
  }

  return mockState.inventory.filter((item) => item.branchId === branchId);
}

// ============================================================================
// Sales
// ============================================================================

export async function createSale(
  branchId: string,
  items: CartItem[]
): Promise<void> {
  await delay(500);
  checkFailMode();

  const branch = mockState.branches.find((b) => b.id === branchId);
  if (!branch) {
    throw new ApiError('NOT_FOUND', 'Cabang tidak ditemukan');
  }

  // Validasi stok
  for (const item of items) {
    const inventory = mockState.inventory.find(
      (inv) => inv.productId === item.productId && inv.branchId === branchId
    );
    if (!inventory || inventory.stock < item.qty) {
      throw new ApiError('INSUFFICIENT_STOCK', 'Stok tidak mencukupi');
    }
  }

  // Kurangi stok
  for (const item of items) {
    const inventory = mockState.inventory.find(
      (inv) => inv.productId === item.productId && inv.branchId === branchId
    );
    if (inventory) {
      inventory.stock -= item.qty;
    }
  }

  // Simpan history penjualan
  const saleItems: POItem[] = items.map((item) => {
    const product = mockState.products.find((p) => p.id === item.productId);
    return {
      productId: item.productId,
      name: product?.name || '',
      qty: item.qty,
      unitPrice: product?.price || 0,
    };
  });

  mockState.salesHistory.push({
    branchId,
    items: saleItems,
    datetime: new Date().toISOString(),
  });
}

export async function previewImport(file: File): Promise<ImportRow[]> {
  await delay(500);
  checkFailMode();

  // Simulasi parsing CSV
  const mockRows: ImportRow[] = [
    {
      line: 1,
      datetime: '2026-12-28 14:30:00',
      branchName: 'Cabang A',
      sku: 'BRS-5KG',
      qty: 2,
      price: 75000,
    },
    {
      line: 2,
      datetime: '2026-12-28 15:45:00',
      branchName: 'Cabang A',
      sku: 'MYK-1L',
      qty: 3,
      price: 18000,
    },
    {
      line: 3,
      datetime: '2026-12-28 16:20:00',
      branchName: 'Cabang B',
      sku: 'XXX-INVALID',
      qty: 1,
      price: 10000,
      error: 'SKU tidak ditemukan',
    },
  ];

  return mockRows;
}

export async function importSales(rows: ImportRow[]): Promise<void> {
  await delay(500);
  checkFailMode();

  const validRows = rows.filter((row) => !row.error);

  for (const row of validRows) {
    const product = mockState.products.find((p) => p.sku === row.sku);
    const branch = mockState.branches.find((b) => b.name === row.branchName);

    if (product && branch) {
      const inventory = mockState.inventory.find(
        (inv) => inv.productId === product.id && inv.branchId === branch.id
      );

      if (inventory) {
        inventory.stock -= row.qty;
      }

      mockState.salesHistory.push({
        branchId: branch.id,
        items: [
          {
            productId: product.id,
            name: product.name,
            qty: row.qty,
            unitPrice: row.price,
          },
        ],
        datetime: row.datetime,
      });
    }
  }
}

// ============================================================================
// Agent
// ============================================================================

export async function startAgentRun(goal: string): Promise<AgentRun> {
  await delay(500);
  checkFailMode();

  const newRun: AgentRun = {
    id: `run-${Date.now()}`,
    goal,
    status: 'BERJALAN',
    steps: [],
  };

  mockState.agentRuns.push(newRun);
  return newRun;
}

export async function getAgentRun(id: string): Promise<AgentRun> {
  await delay(500);
  checkFailMode();

  const run = mockState.agentRuns.find((r) => r.id === id);
  if (!run) {
    throw new ApiError('NOT_FOUND', 'Agent run tidak ditemukan');
  }

  return { ...run };
}

// ============================================================================
// Purchase Orders
// ============================================================================

export async function getPendingOrders(): Promise<PurchaseOrder[]> {
  await delay(500);
  checkFailMode();

  return mockState.purchaseOrders.filter(
    (po) => po.status === 'MENUNGGU_PERSETUJUAN'
  );
}

export async function getOrder(id: string): Promise<PurchaseOrder> {
  await delay(500);
  checkFailMode();

  const po = mockState.purchaseOrders.find((p) => p.id === id);
  if (!po) {
    throw new ApiError('NOT_FOUND', 'Pesanan tidak ditemukan');
  }

  return { ...po };
}

export async function updateOrderQty(
  id: string,
  version: number,
  items: POItem[]
): Promise<PurchaseOrder> {
  await delay(500);
  checkFailMode();

  const po = mockState.purchaseOrders.find((p) => p.id === id);
  if (!po) {
    throw new ApiError('NOT_FOUND', 'Pesanan tidak ditemukan');
  }

  if (po.version !== version) {
    throw new ApiError('STALE', 'Versi pesanan sudah berubah, muat ulang data');
  }

  // Update items dan version
  po.items = items;
  po.version += 1;

  // Hitung ulang total
  const itemsTotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  po.total = itemsTotal + po.shippingCost;

  return { ...po };
}

export async function approveOrder(
  id: string,
  version: number
): Promise<void> {
  await delay(500);
  checkFailMode();

  const po = mockState.purchaseOrders.find((p) => p.id === id);
  if (!po) {
    throw new ApiError('NOT_FOUND', 'Pesanan tidak ditemukan');
  }

  if (po.version !== version) {
    throw new ApiError('STALE', 'Versi pesanan sudah berubah, muat ulang data');
  }

  if (po.status !== 'MENUNGGU_PERSETUJUAN') {
    throw new ApiError('INVALID', 'Pesanan tidak dalam status menunggu persetujuan');
  }

  if (po.total > po.cashAvailable) {
    throw new ApiError('INSUFFICIENT_CASH', 'Kas tidak mencukupi');
  }

  // Update status
  po.status = 'DISETUJUI';
  po.version += 1;
}

export async function rejectOrder(
  id: string,
  version: number,
  reason: string
): Promise<void> {
  await delay(500);
  checkFailMode();

  const po = mockState.purchaseOrders.find((p) => p.id === id);
  if (!po) {
    throw new ApiError('NOT_FOUND', 'Pesanan tidak ditemukan');
  }

  if (po.version !== version) {
    throw new ApiError('STALE', 'Versi pesanan sudah berubah, muat ulang data');
  }

  if (po.status !== 'MENUNGGU_PERSETUJUAN') {
    throw new ApiError('INVALID', 'Pesanan tidak dalam status menunggu persetujuan');
  }

  // Update status
  po.status = 'DITOLAK';
  po.rejectReason = reason;
  po.version += 1;
}

export async function getShippingOrders(): Promise<PurchaseOrder[]> {
  await delay(500);
  checkFailMode();

  return mockState.purchaseOrders.filter((po) => po.status === 'TERKIRIM');
}

export async function receiveOrder(id: string): Promise<void> {
  await delay(500);
  checkFailMode();

  const po = mockState.purchaseOrders.find((p) => p.id === id);
  if (!po) {
    throw new ApiError('NOT_FOUND', 'Pesanan tidak ditemukan');
  }

  if (po.status !== 'TERKIRIM') {
    throw new ApiError('INVALID', 'Pesanan tidak dalam status terkirim');
  }

  // Update status
  po.status = 'DITERIMA';

  // Tambah stok
  const branch = mockState.branches.find((b) => b.name === po.branchName);
  if (branch) {
    for (const item of po.items) {
      const inventory = mockState.inventory.find(
        (inv) => inv.productId === item.productId && inv.branchId === branch.id
      );
      if (inventory) {
        inventory.stock += item.qty;
      }
    }
  }
}

// ============================================================================
// Tax
// ============================================================================

export async function getTaxSummary(period: string): Promise<TaxSummary> {
  await delay(500);
  checkFailMode();

  if (mockState.taxSummary.period !== period) {
    throw new ApiError('NOT_FOUND', 'Data pajak periode ini tidak ditemukan');
  }

  return { ...mockState.taxSummary };
}

export async function approveTax(period: string, version: number): Promise<void> {
  await delay(500);
  checkFailMode();

  if (mockState.taxSummary.period !== period) {
    throw new ApiError('NOT_FOUND', 'Data pajak periode ini tidak ditemukan');
  }

  if (mockState.taxSummary.version !== version) {
    throw new ApiError('STALE', 'Versi data pajak sudah berubah, muat ulang data');
  }

  if (mockState.taxSummary.status !== 'DRAFT') {
    throw new ApiError('INVALID', 'Data pajak tidak dalam status draft');
  }

  mockState.taxSummary.status = 'DISETUJUI';
  mockState.taxSummary.version += 1;
  mockState.taxSummary.billingCode = `BP${period.replace('-', '')}${Math.floor(Math.random() * 10000)}`;
}

export async function requestTaxCorrection(
  period: string,
  note: string
): Promise<void> {
  await delay(500);
  checkFailMode();

  if (mockState.taxSummary.period !== period) {
    throw new ApiError('NOT_FOUND', 'Data pajak periode ini tidak ditemukan');
  }

  mockState.taxSummary.status = 'DIKOREKSI';
  mockState.taxSummary.version += 1;
}

