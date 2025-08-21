import { defineStore } from "pinia";
import { useSupabase } from "src/composables/useSupabase";
import { Invoice, InvoiceItem, InvoiceType } from "src/types/invoice";
import { computed, ref } from "vue";
import { useTemplateStore } from "./template";

export const useInvoiceStore = defineStore("invoice", () => {
  const { supabase } = useSupabase();
  const templateStore = useTemplateStore();

  // State
  const currentInvoice = ref<Invoice>({
    company_name: "",
    invoice_date:
      new Date().toISOString().split("T")[0] ?? new Date().toISOString(),
    invoice_number: "",
    customer_name: "",
    items: [],
    total_amount: 0,
    additional_notes: "",
    terms_conditions: "",
    invoice_type: InvoiceType.PRODUCT_SELLING,
  });

  const invoices = ref<Invoice[]>([]);
  const loading = ref(false);

  // Getters
  const totalAmount = computed(() => {
    return currentInvoice.value.items.reduce(
      (sum, item) => sum + item.total,
      0
    );
  });

  // Actions
  const generateInvoiceNumber = () => {
    const timestamp = Date.now();
    const type = currentInvoice.value.invoice_type.toUpperCase().slice(0, 3);
    return `${type}-${timestamp}`;
  };

  const addItem = (item: Omit<InvoiceItem, "total">) => {
    const newItem: InvoiceItem = {
      ...item,
      total: item.quantity * item.price,
    };
    currentInvoice.value.items.push(newItem);
    updateTotal();
  };

  const updateItem = (index: number, item: Partial<InvoiceItem>) => {
    const currentItem = currentInvoice.value.items[index];
    const updatedItem = { ...currentItem, ...item };
    updatedItem.total =
      (updatedItem.quantity as number) * (updatedItem.price as number);
    currentInvoice.value.items[index] = updatedItem as InvoiceItem;
    updateTotal();
  };

  const removeItem = (index: number) => {
    currentInvoice.value.items.splice(index, 1);
    updateTotal();
  };

  const updateTotal = () => {
    currentInvoice.value.total_amount = totalAmount.value;
  };

  const saveInvoice = async () => {
    loading.value = true;
    try {
      if (!currentInvoice.value.invoice_number) {
        currentInvoice.value.invoice_number = generateInvoiceNumber();
      }

      const { data, error } = await supabase
        .from("invoices")
        .upsert({
          ...currentInvoice.value,
          template_id: templateStore.selectedTemplate?.id,
        })
        .select();

      if (error) throw error;

      if (data && data) {
        currentInvoice.value = data as unknown as Invoice;
        await loadInvoices();
      }

      return data;
    } catch (error) {
      console.error("Error saving invoice:", error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  const loadInvoices = async () => {
    loading.value = true;
    try {
      const { data, error } = await supabase
        .from("invoices")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      invoices.value = data || [];
    } catch (error) {
      console.error("Error loading invoices:", error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  const loadInvoice = async (id: string) => {
    loading.value = true;
    try {
      const { data, error } = await supabase
        .from("invoices")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      currentInvoice.value = data;
    } catch (error) {
      console.error("Error loading invoice:", error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  const resetCurrentInvoice = () => {
    currentInvoice.value = {
      company_name: "",
      invoice_date:
        new Date().toISOString().split("T")[0] ?? new Date().toISOString(),
      invoice_number: "",
      customer_name: "",
      items: [],
      total_amount: 0,
      additional_notes: "",
      terms_conditions: "",
      invoice_type: InvoiceType.PRODUCT_SELLING,
    };
  };

  return {
    // State
    currentInvoice,
    invoices,
    loading,

    // Getters
    totalAmount,

    // Actions
    generateInvoiceNumber,
    addItem,
    updateItem,
    removeItem,
    updateTotal,
    saveInvoice,
    loadInvoices,
    loadInvoice,
    resetCurrentInvoice,
  };
});
