import type {
  User,
  Branch,
  Product,
  InventoryItem,
  PurchaseOrder,
  POItem,
  AgentRun,
  TaxSummary,
  DashboardSummary,
  CartItem,
  ImportRow,
} from './types';
import { ApiError } from './types';

// ============================================================================
// NiagaPilot AI - API Layer (Connected to Supabase Backend)
// ============================================================================

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    throw new ApiError('INVALID', data.error || 'Server error');
  }
  return data.data ?? data;
}

// ============================================================================
// Authentication
// ============================================================================

export async function login(email: string, password: string): Promise<User> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
}

export async function logout(): Promise<void> {
  const res = await fetch('/api/auth/logout', { method: 'POST' });
  return handleResponse(res);
}

export async function getCurrentUser(): Promise<User | null> {
  const res = await fetch('/api/auth/me');
  if (res.status === 401) return null;
  return handleResponse(res);
}

// ============================================================================
// Master Data
// ============================================================================

export async function getBranches(): Promise<Branch[]> {
  const res = await fetch('/api/branches');
  return handleResponse(res);
}

export async function getProducts(): Promise<Product[]> {
  const res = await fetch('/api/products');
  return handleResponse(res);
}

export async function getDashboard(): Promise<DashboardSummary> {
  const res = await fetch('/api/dashboard');
  return handleResponse(res);
}

// ============================================================================
// Inventory
// ============================================================================

export async function getInventory(branchId: string): Promise<InventoryItem[]> {
  const res = await fetch(`/api/inventory?branch_id=${branchId}`);
  const data = await handleResponse<any[]>(res);

  return data.map(item => ({
    productId: item.products.id,
    productName: item.products.nama,
    branchId: branchId,
    stock: item.stok,
    reorderPoint: item.reorder_point,
    avgDailySales: 0, // Calculated by backend tool usually
    status: item.stok <= item.reorder_point / 2 ? 'KRITIS' : item.stok <= item.reorder_point ? 'MENIPIS' : 'AMAN'
  }));
}

// ============================================================================
// Sales
// ============================================================================

export async function createSale(branchId: string, items: CartItem[]): Promise<void> {
  // In real implementation, CartItem needs price. 
  // For demo, we assume frontend provides it or backend fetches it.
  const res = await fetch('/api/sales', {
    method: 'POST',
    body: JSON.stringify({
      branch_id: branchId,
      items: items.map(i => ({
        product_id: i.productId,
        qty: i.qty
      }))
    }),
  });
  return handleResponse(res);
}

export async function previewImport(file: File): Promise<ImportRow[]> {
  // Simulasi parsing file CSV di frontend
  const text = await file.text();
  const lines = text.split('\n').filter(Boolean);
  const rows: ImportRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(s => s.trim());
    if (cols.length >= 5) {
      rows.push({
        line: i,
        datetime: cols[0],
        branchName: cols[1],
        sku: cols[2],
        qty: parseInt(cols[3]) || 1,
        price: parseFloat(cols[4]) || 0
      });
    }
  }
  return rows;
}

export async function importSales(rows: ImportRow[]): Promise<void> {
  const res = await fetch('/api/sales/import', {
    method: 'POST',
    body: JSON.stringify({
      branch_id: 'auto',
      csv_data: rows
    }),
  });
  return handleResponse(res);
}

// ============================================================================
// Agent
// ============================================================================

export async function startAgentRun(goal: string): Promise<AgentRun> {
  const res = await fetch('/api/agent/runs', {
    method: 'POST',
    body: JSON.stringify({ goal }),
  });
  return handleResponse(res);
}

export async function getAgentRun(id: string): Promise<AgentRun> {
  const res = await fetch(`/api/agent/runs/${id}`);
  return handleResponse(res);
}

// ============================================================================
// Purchase Orders
// ============================================================================

export async function getPendingOrders(): Promise<PurchaseOrder[]> {
  const res = await fetch('/api/approvals');
  return handleResponse(res);
}

export async function getShippingOrders(): Promise<PurchaseOrder[]> {
  const res = await fetch('/api/purchase-orders?status=TERKIRIM');
  return handleResponse(res);
}

export async function getReceivedOrders(): Promise<PurchaseOrder[]> {
  const res = await fetch('/api/purchase-orders?status=DITERIMA');
  return handleResponse(res);
}

export async function receiveOrder(id: string): Promise<void> {
  const res = await fetch(`/api/purchase-orders/${id}/receive`, {
    method: 'POST',
  });
  return handleResponse(res);
}

// ============================================================================
// Tax
// ============================================================================

export async function getTaxSummary(period: string): Promise<TaxSummary> {
  const res = await fetch(`/api/tax/${period}`);
  return handleResponse(res);
}

export async function approveTax(period: string, _version?: number): Promise<void> {
  const res = await fetch(`/api/tax/${period}`, {
    method: 'POST',
    body: JSON.stringify({ status: 'FINAL' })
  });
  return handleResponse(res);
}

export async function requestTaxCorrection(period: string, notes: string): Promise<void> {
  const res = await fetch(`/api/tax/${period}`, {
    method: 'POST',
    body: JSON.stringify({ status: 'DRAFT', notes })
  });
  return handleResponse(res);
}

export async function getOrder(id: string): Promise<PurchaseOrder> {
  return handleResponse(await fetch(`/api/approvals/${id}`));
}

async function decide(id: string, body: object): Promise<void> {
  return handleResponse(await fetch(`/api/approvals/${id}`, { method: 'POST', body: JSON.stringify(body) }));
}

export const approveOrder = (id: string, version: number) => decide(id, { version, approve: true });
export const rejectOrder = (id: string, version: number, reason: string) => decide(id, { version, approve: false, reason });

export async function updateOrderQty(_id: string, _version: number, _items: POItem[]): Promise<void> {
  throw new ApiError('INVALID', 'Ubah jumlah belum tersedia');
}
