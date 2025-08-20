export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Invoice {
  id?: string;
  invoiceNumber: string;
  companyName: string;
  invoiceDate: Date;
  customerName: string;
  customerAddress?: string;
  customerEmail?: string;
  customerPhone?: string;
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  additionalNotes?: string;
  termsAndConditions?: string;
  type: InvoiceType;
  templateId: string;
  status: InvoiceStatus;
  createdAt?: Date;
  updatedAt?: Date;
  dueDate?: Date;
  currency: string;
  paymentMethod?: string;
}

export enum InvoiceType {
  PRODUCT_SELLING = "product_selling",
  PRODUCT_PURCHASE = "product_purchase",
  EMPLOYEE_SALARY = "employee_salary",
}

export enum InvoiceStatus {
  DRAFT = "draft",
  SENT = "sent",
  PAID = "paid",
  OVERDUE = "overdue",
  CANCELLED = "cancelled",
}
