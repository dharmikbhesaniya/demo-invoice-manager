import { computed } from "vue";
import { useInvoiceStore } from "src/stores/invoice";
import { InvoiceItem } from "src/types/invoice";

export const useInvoice = () => {
  const invoiceStore = useInvoiceStore();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const calculateItemTotal = (quantity: number, price: number) => {
    return quantity * price;
  };

  const validateInvoice = computed(() => {
    const invoice = invoiceStore.currentInvoice;
    const errors: string[] = [];

    if (!invoice.company_name.trim()) errors.push("Company name is required");
    if (!invoice.customer_name.trim()) errors.push("Customer name is required");
    if (!invoice.invoice_date) errors.push("Invoice date is required");
    if (invoice.items.length === 0)
      errors.push("At least one item is required");

    invoice.items.forEach((item, index) => {
      if (!item.name.trim()) errors.push(`Item ${index + 1} name is required`);
      if (item.quantity <= 0)
        errors.push(`Item ${index + 1} quantity must be greater than 0`);
      if (item.price <= 0)
        errors.push(`Item ${index + 1} price must be greater than 0`);
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  });

  return {
    formatCurrency,
    calculateItemTotal,
    validateInvoice,
  };
};
