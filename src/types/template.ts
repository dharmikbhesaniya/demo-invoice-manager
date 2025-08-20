export interface InvoiceTemplate {
  id: string;
  name: string;
  description?: string;
  htmlContent: string;
  thumbnailUrl?: string;
  isDefault: boolean;
  isCustom: boolean;
  createdAt: Date;
  updatedAt: Date;
  userId?: string;
}

export interface TemplateVariable {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "currency" | "array";
  required: boolean;
}
