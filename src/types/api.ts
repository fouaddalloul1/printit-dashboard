/** Types aligned with Print It OpenAPI (Admin + Auth) — live server */

export type UserRole = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  isVerified: boolean;
  createdAt?: string;
}

export interface CsrfTokenResponse {
  csrfToken: string;
}

export interface AuthResponse {
  user: User;
}

export interface ApiErrorBody {
  error: {
    code?: string;
    message?: string;
    [key: string]: unknown;
  };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
}

export interface Address {
  recipientName?: string;
  details?: string;
  latitude?: number;
  longitude?: number;
  fullName?: string;
  phone: string;
  city: string;
  region?: string;
  street?: string;
  postalCode?: string;
  deliveryNotes?: string;
}

export interface Measurements {
  lengthMm?: number;
  widthMm?: number;
  heightMm?: number;
  thicknessMm?: number;
  holeDiameterMm?: number;
  notes?: string;
}

export interface RequestAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  contentUrl: string;
}

export type CustomRequestStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "NEEDS_INFO"
  | "QUOTED"
  | "REJECTED";

export interface AdminCustomerSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface CustomRequest {
  customer?: AdminCustomerSummary | null;
  id: string;
  customerId: string;
  /** Real API: "BROKEN_PART" | "FROM_IMAGE" */
  type: string;
  title: string;
  description: string;
  quantity: number;
  /** Real API fields */
  preferredMaterial?: string | null;
  preferredColor?: string | null;
  measurements?: Measurements | null;
  sourceRequestId?: string | null;
  /** Legacy mock fields (kept optional for compatibility) */
  usageContext?: string;
  deviceBrand?: string;
  deviceModel?: string;
  deliveryCity?: string;
  deliveryRegion?: string;
  status: CustomRequestStatus;
  reviewNote?: string | null;
  rejectionReason?: string | null;
  quoteId?: string | null;
  attachments: RequestAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomRequestList {
  data: CustomRequest[];
  pagination: Pagination;
}

/** Real API: prices are decimal strings e.g. "150.00", currency SYP */
export interface Quote {
  id: string;
  customRequestId: string;
  preparedByAdminId: string;
  quantity: number;
  material: string;
  unitPrice: string;
  total: string;
  currency: string;
  estimatedProductionDays: number;
  notes?: string;
  estimatedCost?: string | null;
  status: string;
  expiresAt: string;
  createdAt: string;
  /** Legacy mock fields (kept optional for older local data). */
  designFeeMinor?: number;
  unitPriceMinor?: number;
  shippingFeeMinor?: number;
  totalMinor?: number;
}

export interface CreateQuoteInput {
  quantity: number;
  material: string;
  unitPrice: string; // "100.00"
  estimatedProductionDays: number;
  notes?: string;
  estimatedCost?: string | null; // ADMIN only
}

export type AdminReviewInput =
  | { status: "UNDER_REVIEW" }
  | { status: "NEEDS_INFO"; reviewNote: string }
  | { status: "REJECTED"; rejectionReason: string };

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "READY_FOR_DELIVERY"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItem {
  id: string;
  orderId: string;
  sourceType: string;
  productVariantId?: string;
  quoteId?: string;
  /** Normalized display fields */
  titleSnapshot: string;
  materialSnapshot?: string;
  colorSnapshot?: string;
  /** Real API fields */
  title?: string;
  material?: string | null;
  color?: string | null;
  quantity: number;
  unitPrice?: string;
  unitPriceMinor?: number;
  designFeeMinor?: number;
  lineTotal?: string;
  lineTotalMinor?: number;
  reviewed?: boolean;
  estimatedCost?: string | null;
  fulfillmentMode?: string;
  fulfillmentModeSnapshot?: string;
  estimatedProductionDays?: number | null;
  estimatedProductionDaysSnapshot?: number;
}

export interface Order {
  customer?: AdminCustomerSummary | null;
  id: string;
  customerId: string;
  source?: string;
  status: OrderStatus;
  items: OrderItem[];
  shippingAddress?: Address;
  subtotal?: string;
  shippingFee?: string;
  total?: string;
  subtotalMinor?: number;
  shippingFeeMinor?: number;
  totalMinor?: number;
  currency: string;
  trackingNumber?: string;
  carrier?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOrderList {
  data: Order[];
  pagination: Pagination;
}

export interface AdminOrderStatusInput {
  status: "IN_PROGRESS" | "READY_FOR_DELIVERY" | "SHIPPED" | "DELIVERED";
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface CategoryList {
  data: Category[];
}

export interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  material: string;
  color: string;
  /** Real API: decimal string "150.00" */
  price?: string;
  /** Legacy mock field */
  priceMinor?: number;
  currency?: string;
  isActive: boolean;
  fulfillmentMode: string;
  stockQuantity: number;
  estimatedProductionDays?: number | null;
  unitCost?: string | null;
  isAvailable?: boolean;
}

export interface Product {
  id: string;
  categoryId?: string | null;
  title: string;
  description: string;
  isActive: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  startingPrice?: string;
  startingPriceMinor?: number;
}

export interface AdminProductList {
  data: Product[];
  pagination: Pagination;
}
