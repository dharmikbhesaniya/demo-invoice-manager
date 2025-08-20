import { ref } from "vue";
import { supabase } from "../services/supabase";
import { useTemplateStore } from "../stores/template";
import type { InvoiceTemplate } from "../types/template";

export const useTemplateUpload = () => {
  const templateStore = useTemplateStore();
  const loading = ref(false);
  const error = ref<string | null>(null);
  const uploadProgress = ref(0);

  const uploadTemplate = async (
    file: File,
    templateName: string,
    description?: string
  ): Promise<InvoiceTemplate | null> => {
    loading.value = true;
    error.value = null;
    uploadProgress.value = 0;

    try {
      // Read file content
      const htmlContent = await readFileAsText(file);

      // Validate HTML content
      if (!validateTemplate(htmlContent)) {
        throw new Error("Invalid template format");
      }

      // Upload template file to Supabase Storage
      const fileName = `templates/${Date.now()}-${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("invoice-templates")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("invoice-templates")
        .getPublicUrl(fileName);

      // Save template metadata to database
      const templateData: Omit<InvoiceTemplate, "id"> = {
        name: templateName,
        description,
        htmlContent,
        thumbnailUrl: urlData.publicUrl,
        isDefault: false,
        isCustom: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const { data, error: dbError } = await supabase
        .from("invoice_templates")
        .insert(templateData)
        .select()
        .single();

      if (dbError) throw dbError;

      const newTemplate: InvoiceTemplate = {
        ...data,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };

      templateStore.addTemplate(newTemplate);
      uploadProgress.value = 100;

      return newTemplate;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to upload template";
      return null;
    } finally {
      loading.value = false;
    }
  };

  const loadTemplates = async (): Promise<InvoiceTemplate[]> => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: fetchError } = await supabase
        .from("invoice_templates")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      const templates: InvoiceTemplate[] = data.map((item) => ({
        ...item,
        createdAt: new Date(item.created_at),
        updatedAt: new Date(item.updated_at),
      }));

      templateStore.templates = templates;
      return templates;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to load templates";
      return [];
    } finally {
      loading.value = false;
    }
  };

  const deleteTemplate = async (templateId: string): Promise<boolean> => {
    loading.value = true;
    error.value = null;

    try {
      const { error: deleteError } = await supabase
        .from("invoice_templates")
        .delete()
        .eq("id", templateId);

      if (deleteError) throw deleteError;

      templateStore.removeTemplate(templateId);
      return true;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to delete template";
      return false;
    } finally {
      loading.value = false;
    }
  };

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const validateTemplate = (htmlContent: string): boolean => {
    // Basic validation - check for required template variables
    const requiredVariables = [
      "{{companyName}}",
      "{{invoiceNumber}}",
      "{{customerName}}",
      "{{items}}",
      "{{totalAmount}}",
    ];

    return requiredVariables.some((variable) => htmlContent.includes(variable));
  };

  return {
    loading,
    error,
    uploadProgress,
    uploadTemplate,
    loadTemplates,
    deleteTemplate,
  };
};
