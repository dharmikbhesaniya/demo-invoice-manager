import { defineStore } from "pinia";
import { useSupabase } from "src/composables/useSupabase";
import { CustomForm } from "src/types/custom-form";
import { ref } from "vue";

export const useCustomFormStore = defineStore("customForm", () => {
  const { supabase } = useSupabase();

  const customForms = ref<CustomForm[]>([]);
  const loading = ref(false);

  // Load all custom forms
  const loadCustomForms = async () => {
    loading.value = true;
    try {
      const { data, error } = await supabase
        .from("custom_forms")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      customForms.value = data || [];
    } catch (error) {
      console.error("Error loading custom forms:", error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  // Save custom form
  const saveCustomForm = async (form: CustomForm) => {
    loading.value = true;
    try {
      const { data, error } = await supabase
        .from("custom_forms")
        .insert({
          name: form.name,
          description: form.description,
          form_fields: form.form_fields,
        })
        .select()
        .single();

      if (error) throw error;

      customForms.value.unshift(data);
      return data;
    } catch (error) {
      console.error("Error saving custom form:", error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  // Save invoice form data
  const saveInvoiceFormData = async (
    invoiceId: string,
    formData: Record<string, any>
  ) => {
    loading.value = true;
    try {
      // Check if data already exists
      const { data: existing } = await supabase
        .from("invoice_form_data")
        .select("id")
        .eq("invoice_id", invoiceId)
        .single();

      if (existing) {
        // Update existing
        const { data, error } = await supabase
          .from("invoice_form_data")
          .update({
            form_data: formData,
            updated_at: new Date().toISOString(),
          })
          .eq("invoice_id", invoiceId)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        // Create new
        const { data, error } = await supabase
          .from("invoice_form_data")
          .insert({
            invoice_id: invoiceId,
            form_data: formData,
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    } catch (error) {
      console.error("Error saving invoice form data:", error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  // Load invoice form data
  const loadInvoiceFormData = async (invoiceId: string) => {
    loading.value = true;
    try {
      const { data, error } = await supabase
        .from("invoice_form_data")
        .select("*")
        .eq("invoice_id", invoiceId)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data;
    } catch (error) {
      console.error("Error loading invoice form data:", error);
      throw error;
    } finally {
      loading.value = false;
    }
  };

  return {
    customForms,
    loading,
    loadCustomForms,
    saveCustomForm,
    saveInvoiceFormData,
    loadInvoiceFormData,
  };
});
