import { ref } from "vue";
import { supabase } from "../services/supabase";
import { useInvoiceStore } from "../stores/invoice";
import type { Invoice } from "../types/invoice";

export const useInvoice = () => {
  const invoiceStore = useInvoiceStore();
  const loading = ref(false);
  const error = ref<string | null>(null);

  const saveInvoice = async (invoice: Invoice): Promise<Invoice | null> => {
    loading.value = true;
    error.value = null;

    try {
      const invoiceData = {
        ...invoice,
        items: JSON.stringify(invoice.items),
        updated_at: new Date().toISOString(),
      };

      if (invoice.id) {
        // Update existing invoice
        const { data, error: updateError } = await supabase
          .from("invoices")
          .update(invoiceData)
          .eq("id", invoice.id)
          .select()
          .single();

        if (updateError) throw updateError;
        return data as Invoice;
      } else {
        // Create new invoice
        const { data, error: insertError } = await supabase
          .from("invoices")
          .insert(invoiceData)
          .select()
          .single();

        if (insertError) throw insertError;
        return data as Invoice;
      }
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to save invoice";
      return null;
    } finally {
      loading.value = false;
    }
  };

  const loadInvoice = async (invoiceId: string): Promise<Invoice | null> => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await supabase
        .from("invoices")
        .select("*")
        .eq("id", invoiceId)
        .single();

      if (fetchError) throw fetchError;

      const invoice: Invoice = {
        ...data,
        items: JSON.parse(data.items),
        invoiceDate: new Date(data.invoice_date),
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
        dueDate: data.due_date ? new Date(data.due_date) : undefined,
      };

      invoiceStore.setCurrentInvoice(invoice);
      return invoice;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to load invoice";
      return null;
    } finally {
      loading.value = false;
    }
  };

  const loadInvoices = async (): Promise<Invoice[]> => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await supabase
        .from("invoices")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      const invoices: Invoice[] = data.map((item) => ({
        ...item,
        items: JSON.parse(item.items),
        invoiceDate: new Date(item.invoice_date),
        createdAt: new Date(item.created_at),
        updatedAt: new Date(item.updated_at),
        dueDate: item.due_date ? new Date(item.due_date) : undefined,
      }));

      invoiceStore.invoices = invoices;
      return invoices;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to load invoices";
      return [];
    } finally {
      loading.value = false;
    }
  };

  const deleteInvoice = async (invoiceId: string): Promise<boolean> => {
    loading.value = true;
    error.value = null;

    try {
      const { error: deleteError } = await supabase
        .from("invoices")
        .delete()
        .eq("id", invoiceId);

      if (deleteError) throw deleteError;

      invoiceStore.invoices = invoiceStore.invoices.filter(
        (inv) => inv.id !== invoiceId
      );
      return true;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to delete invoice";
      return false;
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    error,
    saveInvoice,
    loadInvoice,
    loadInvoices,
    deleteInvoice,
  };
};
