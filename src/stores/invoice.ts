import { defineStore } from "pinia";
import { ref, computed } from "vue";
import {
  Invoice,
  InvoiceItem,
  InvoiceType,
  InvoiceStatus,
} from "../types/invoice";
import { generateInvoiceNumber } from "src/utils/invoiceNumber";

export const useInvoiceStore = defineStore("invoice", () => {
  // State
  const currentInvoice = ref<Invoice | null>(null);
  const invoices = ref<Invoice[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const invoiceCount = computed(() => invoices.value.length);
  const totalRevenue = computed(() =>
    invoices.value
      .filter((inv) => inv.type === "product_selling" && inv.status === "paid")
      .reduce((sum, inv) => sum + inv.totalAmount, 0)
  );

  // Actions
  const createNewInvoice = (type: InvoiceType): Invoice => {
    const newInvoice: Invoice = {
      invoiceNumber: generateInvoiceNumber(),
      companyName: "",
      invoiceDate: new Date(),
      customerName: "",
      items: [],
      subtotal: 0,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 0,
      type,
      templateId: "",
      status: InvoiceStatus.DRAFT,
      currency: "USD",
    };

    currentInvoice.value = newInvoice;
    return newInvoice;
  };

  const addInvoiceItem = (item: Omit<InvoiceItem, "id" | "total">) => {
    if (!currentInvoice.value) return;

    const newItem: InvoiceItem = {
      id: crypto.randomUUID(),
      ...item,
      total: item.quantity * item.price,
    };

    currentInvoice.value.items.push(newItem);
    calculateTotals();
  };

  const removeInvoiceItem = (itemId: string) => {
    if (!currentInvoice.value) return;

    currentInvoice.value.items = currentInvoice.value.items.filter(
      (item) => item.id !== itemId
    );
    calculateTotals();
  };

  const updateInvoiceItem = (itemId: string, updates: Partial<InvoiceItem>) => {
    if (!currentInvoice.value) return;

    const itemIndex = currentInvoice.value.items.findIndex(
      (item) => item.id === itemId
    );
    if (itemIndex !== -1) {
      const item = currentInvoice.value.items[itemIndex];
      if (item) {
        Object.assign(item, updates);

        if ("quantity" in updates || "price" in updates) {
          item.total = item.quantity * item.price;
        }
      }

      calculateTotals();
    }
  };

  const calculateTotals = () => {
    if (!currentInvoice.value) return;

    const subtotal = currentInvoice.value.items.reduce(
      (sum, item) => sum + item.total,
      0
    );

    const taxAmount = subtotal * (currentInvoice.value.taxRate / 100);
    const totalAmount = subtotal + taxAmount;

    currentInvoice.value.subtotal = subtotal;
    currentInvoice.value.taxAmount = taxAmount;
    currentInvoice.value.totalAmount = totalAmount;
  };

  const setCurrentInvoice = (invoice: Invoice) => {
    currentInvoice.value = invoice;
  };

  const clearCurrentInvoice = () => {
    currentInvoice.value = null;
  };

  return {
    // State
    currentInvoice,
    invoices,
    loading,
    error,

    // Getters
    invoiceCount,
    totalRevenue,

    // Actions
    createNewInvoice,
    addInvoiceItem,
    removeInvoiceItem,
    updateInvoiceItem,
    calculateTotals,
    setCurrentInvoice,
    clearCurrentInvoice,
  };
});
