import type { Invoice, InvoiceItem } from "../types/invoice";

export const validateInvoice = (invoice: Partial<Invoice>): string[] => {
  const errors: string[] = [];

  if (!invoice.companyName?.trim()) {
    errors.push("Company name is required");
  }

  if (!invoice.customerName?.trim()) {
    errors.push("Customer name is required");
  }

  if (!invoice.invoiceDate) {
    errors.push("Invoice date is required");
  }

  if (!invoice.items || invoice.items.length === 0) {
    errors.push("At least one item is required");
  }

  if (invoice.items) {
    invoice.items.forEach((item, index) => {
      const itemErrors = validateInvoiceItem(item);
      itemErrors.forEach((error) => {
        errors.push(`Item ${index + 1}: ${error}`);
      });
    });
  }

  if (!invoice.templateId) {
    errors.push("Please select a template");
  }

  return errors;
};

export const validateInvoiceItem = (item: Partial<InvoiceItem>): string[] => {
  const errors: string[] = [];

  if (!item.name?.trim()) {
    errors.push("Item name is required");
  }

  if (!item.quantity || item.quantity <= 0) {
    errors.push("Quantity must be greater than 0");
  }

  if (!item.price || item.price <= 0) {
    errors.push("Price must be greater than 0");
  }

  return errors;
};
