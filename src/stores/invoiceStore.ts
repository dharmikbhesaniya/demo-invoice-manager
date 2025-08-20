import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { Invoice, InvoiceItem, InvoiceTemplate } from '../types/invoice';

export const useInvoiceStore = defineStore('invoice', () => {
  const invoices = ref<Invoice[]>([]);
  const currentInvoice = ref<Invoice | null>(null);
  const selectedTemplate = ref<string>('modern');

  const templates = ref<InvoiceTemplate[]>([
    {
      id: 'modern',
      name: 'Modern',
      description: 'Clean and professional modern design',
    },
    {
      id: 'classic',
      name: 'Classic',
      description: 'Traditional business invoice layout',
    },
    {
      id: 'minimal',
      name: 'Minimal',
      description: 'Simple and elegant minimal design',
    },
    {
      id: 'creative',
      name: 'Creative',
      description: 'Colorful and creative design',
    },
  ]);

  const createNewInvoice = (): Invoice => {
    const newInvoice: Invoice = {
      id: Date.now().toString(),
      invoiceNumber: `INV-${Date.now()}`,
      companyName: '',
      companyAddress: '',
      companyPhone: '',
      companyEmail: '',
      customerName: '',
      customerAddress: '',
      customerPhone: '',
      customerEmail: '',
      date: new Date().toISOString().split('T')[0] ?? new Date().toISOString(),
      dueDate: '',
      items: [],
      subtotal: 0,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 0,
      additionalNotes: '',
      terms: 'Payment is due within 30 days of invoice date.',
      templateId: selectedTemplate.value,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newInvoice;
  };

  const addItem = (invoice: Invoice): void => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      name: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      total: 0,
    };
    invoice.items.push(newItem);
    calculateTotals(invoice);
  };

  const removeItem = (invoice: Invoice, itemId: string): void => {
    const index = invoice.items.findIndex((item) => item.id === itemId);
    if (index > -1) {
      invoice.items.splice(index, 1);
      calculateTotals(invoice);
    }
  };

  const updateItemTotal = (item: InvoiceItem): void => {
    item.total = item.quantity * item.unitPrice;
  };

  const calculateTotals = (invoice: Invoice): void => {
    invoice.subtotal = invoice.items.reduce((sum, item) => sum + item.total, 0);
    invoice.taxAmount = (invoice.subtotal * invoice.taxRate) / 100;
    invoice.totalAmount = invoice.subtotal + invoice.taxAmount;
  };

  const saveInvoice = (invoice: Invoice): void => {
    invoice.updatedAt = new Date().toISOString();
    const existingIndex = invoices.value.findIndex((inv) => inv.id === invoice.id);
    if (existingIndex > -1) {
      invoices.value[existingIndex] = { ...invoice };
    } else {
      invoices.value.push({ ...invoice });
    }
  };

  const deleteInvoice = (invoiceId: string): void => {
    const index = invoices.value.findIndex((inv) => inv.id === invoiceId);
    if (index > -1) {
      invoices.value.splice(index, 1);
    }
  };

  const getInvoiceById = (id: string): Invoice | undefined => {
    return invoices.value.find((inv) => inv.id === id);
  };

  const filteredInvoices = computed(() => {
    return invoices.value.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  });

  return {
    invoices,
    currentInvoice,
    selectedTemplate,
    templates,
    filteredInvoices,
    createNewInvoice,
    addItem,
    removeItem,
    updateItemTotal,
    calculateTotals,
    saveInvoice,
    deleteInvoice,
    getInvoiceById,
  };
});
