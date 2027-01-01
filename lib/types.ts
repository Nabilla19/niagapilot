// ============================================================================
// NiagaPilot AI - Type Definitions
// ============================================================================

export type Role = 'owner' | 'cashier';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Branch {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  unit: string;
  price: number;
}

export type StockStatus = 'AMAN' | 'MENIPIS' | 'KRITIS';

export interface InventoryItem {
  productId: string;
  productName: string;
  branchId: string;
  stock: number;
  reorderPoint: number;
  avgDailySales: number | null;
  status: StockStatus;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface ImportRow {
  line: number;
  datetime: string;
  branchName: string;
  sku: string;
  qty: number;
  price: number;
  error?: string;
}

export type POStatus =
  | 'DRAFT'
  | 'MENUNGGU_PERSETUJUAN'
  | 'DISETUJUI'
  | 'TERKIRIM'
  | 'DITERIMA'
  | 'DITOLAK'
  | 'KEDALUWARSA'
  | 'GAGAL';

export interface POItem {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface SupplierOption {
  vendorName: string;
  etaDays: number;
  total: number;
  selected: boolean;
  rejectReason?: string;
}

export interface CourierOption {
  courierName: string;
  etaDays: number;
  cost: number;
  selected: boolean;
  rejectReason?: string;
}

export interface PurchaseOrder {
  vendorPhone?: string;
  id: string;
  code: string;
  version: number;
  vendorName: string;
  courierName: string;
  branchName: string;
  etaDays: number;
  items: POItem[];
  shippingCost: number;
  total: number;
  cashAvailable: number;
  status: POStatus;
  stock: number;
  reorderPoint: number;
  avgDailySales: number;
  daysUntilEmpty: number;
  supplierOptions: SupplierOption[];
  courierOptions: CourierOption[];
  adjustmentNote?: string;
  deferredItems: string[];
  agentRunId: string;
  rejectReason?: string;
}

export type AgentStepStatus = 'MENUNGGU' | 'BERJALAN' | 'SELESAI' | 'GAGAL';

export interface AgentStep {
  id: string;
  tool: string;
  title: string;
  inputSummary: string;
  outputSummary: string;
  status: AgentStepStatus;
  errorMessage?: string;
}

export type AgentRunStatus = 'BERJALAN' | 'SELESAI' | 'GAGAL';

export interface AgentRun {
  id: string;
  goal: string;
  status: AgentRunStatus;
  steps: AgentStep[];
  poId?: string;
}

export type TaxpayerType = 'ORANG_PRIBADI' | 'PT_PERORANGAN' | 'LAINNYA';
export type TaxStatus = 'DRAFT' | 'DISETUJUI' | 'DIKOREKSI';

export interface TaxSummary {
  period: string;
  version: number;
  taxpayerType: TaxpayerType;
  applicable: boolean;
  notApplicableReason?: string;
  monthRevenue: number;
  previousCumulative: number;
  cumulative: number;
  taxableBase: number;
  tax: number;
  status: TaxStatus;
  billingCode?: string;
}

export interface DashboardSummary {
  monthRevenue: number;
  cashAvailable: number;
  criticalCount: number;
  pendingCount: number;
}

export type ApiErrorCode =
  | 'NETWORK'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'STALE'
  | 'EXPIRED'
  | 'INSUFFICIENT_STOCK'
  | 'INSUFFICIENT_CASH'
  | 'AI_QUOTA'
  | 'INVALID';

export class ApiError extends Error {
  code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}
