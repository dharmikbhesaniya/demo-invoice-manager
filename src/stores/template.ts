import { defineStore } from "pinia";
import { ref } from "vue";
import type { InvoiceTemplate } from "../types/template";

export const useTemplateStore = defineStore("template", () => {
  // State
  const templates = ref<InvoiceTemplate[]>([]);
  const selectedTemplate = ref<InvoiceTemplate | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Actions
  const setSelectedTemplate = (template: InvoiceTemplate) => {
    selectedTemplate.value = template;
  };

  const addTemplate = (template: InvoiceTemplate) => {
    templates.value.push(template);
  };

  const updateTemplate = (
    templateId: string,
    updates: Partial<InvoiceTemplate>
  ) => {
    const index = templates.value.findIndex((t) => t.id === templateId);
    if (index !== -1) {
      Object.assign(templates.value[index] as object, updates, {
        updatedAt: new Date(),
      });
    }
  };

  const removeTemplate = (templateId: string) => {
    templates.value = templates.value.filter((t) => t.id !== templateId);
  };

  const getDefaultTemplates = (): InvoiceTemplate[] => {
    return templates.value.filter((t) => t.isDefault);
  };

  const getCustomTemplates = (): InvoiceTemplate[] => {
    return templates.value.filter((t) => t.isCustom && !t.isDefault);
  };

  return {
    // State
    templates,
    selectedTemplate,
    loading,
    error,

    // Actions
    setSelectedTemplate,
    addTemplate,
    updateTemplate,
    removeTemplate,
    getDefaultTemplates,
    getCustomTemplates,
  };
});
