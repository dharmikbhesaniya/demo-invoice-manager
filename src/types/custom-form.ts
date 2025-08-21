export interface CustomFormField {
  id: string;
  key: string;
  label: string;
  type:
    | "text"
    | "number"
    | "email"
    | "phone"
    | "date"
    | "textarea"
    | "select"
    | "radio"
    | "checkbox";
  placeholder?: string;
  defaultValue?: any;
  required: boolean;
  options?: Array<{ label: string; value: any }>;
  validation?: {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
  width: "full" | "half" | "third";
}

export interface CustomForm {
  id?: string;
  name: string;
  description?: string;
  form_fields: CustomFormField[];
  created_at?: string;
  updated_at?: string;
}

export interface InvoiceFormData {
  id?: string;
  invoice_id: string;
  form_data: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}
