<template>
  <q-card>
    <q-card-section>
      <div class="row justify-between items-center">
        <div class="text-h6">Invoice Templates</div>
        <q-btn
          color="primary"
          icon="add"
          label="Upload Template"
          size="sm"
          @click="showUploadDialog = true"
        />
      </div>
    </q-card-section>

    <q-card-section>
      <div class="row q-gutter-sm">
        <!-- Default Template -->
        <div class="col-12 col-sm-6 col-md-4">
          <q-card
            class="template-card cursor-pointer"
            :class="{ selected: !selectedTemplate }"
            @click="selectDefaultTemplate"
          >
            <q-card-section class="text-center">
              <q-icon name="description" size="48px" color="primary" />
              <div class="text-subtitle2 q-mt-sm">Default Template</div>
              <div class="text-caption text-grey-6">
                Standard invoice layout
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Custom Templates -->
        <div
          v-for="template in templates"
          :key="template.id"
          class="col-12 col-sm-6 col-md-4"
        >
          <q-card
            class="template-card cursor-pointer"
            :class="{ selected: selectedTemplate?.id === template.id }"
            @click="selectTemplate(template)"
          >
            <q-card-section class="text-center relative-position">
              <q-icon
                :name="template.template_type === 'vue' ? 'code' : 'article'"
                size="48px"
                :color="
                  template.template_type === 'vue' ? 'positive' : 'secondary'
                "
              />
              <div class="text-subtitle2 q-mt-sm">{{ template.name }}</div>
              <div class="text-caption text-grey-6">
                {{ new Date(template.created_at).toLocaleDateString() }}
              </div>
              <div class="text-caption text-primary q-mt-xs">
                {{ template.template_type.toUpperCase() }} Template
              </div>

              <!-- Actions Menu -->
              <q-btn
                flat
                round
                icon="more_vert"
                size="sm"
                class="absolute-top-right"
                @click.stop
              >
                <q-menu>
                  <q-list>
                    <q-item clickable @click="previewTemplateHandler(template)">
                      <q-item-section avatar>
                        <q-icon name="visibility" />
                      </q-item-section>
                      <q-item-section>
                        <q-item-label>Preview</q-item-label>
                      </q-item-section>
                    </q-item>
                    <q-item clickable @click="downloadTemplate(template)">
                      <q-item-section avatar>
                        <q-icon name="download" />
                      </q-item-section>
                      <q-item-section>
                        <q-item-label>Download</q-item-label>
                      </q-item-section>
                    </q-item>
                    <q-separator />
                    <q-item clickable @click="confirmDeleteTemplate(template)">
                      <q-item-section avatar>
                        <q-icon name="delete" color="negative" />
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-negative"
                          >Delete</q-item-label
                        >
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-menu>
              </q-btn>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </q-card-section>

    <!-- Upload Template Dialog -->
    <TemplateUploader
      v-model="showUploadDialog"
      @uploaded="onTemplateUploaded"
    />

    <!-- Template Preview Dialog -->
    <q-dialog
      v-model="showPreviewDialog"
      maximized
      transition-show="slide-up"
      transition-hide="slide-down"
    >
      <q-card class="preview-dialog">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">
            Template Preview: {{ previewTemplate?.name }}
          </div>
          <q-space />
          <q-btn flat round icon="close" @click="closePreview" size="md" />
        </q-card-section>

        <q-card-section class="q-pt-none" style="height: calc(100vh - 100px)">
          <div class="row q-gutter-md" style="height: 100%">
            <!-- Template Code View -->
            <div class="col-12 col-md-6">
              <q-card class="full-height">
                <q-card-section>
                  <div class="text-subtitle2 q-mb-md">
                    Template Code
                    <q-badge
                      :color="
                        getTemplateTypeColor(previewTemplate?.template_type)
                      "
                      class="q-ml-sm"
                    >
                      {{ previewTemplate?.template_type?.toUpperCase() }}
                    </q-badge>
                  </div>
                  <div class="code-container">
                    <pre><code v-html="highlightedCode"></code></pre>
                  </div>
                </q-card-section>
              </q-card>
            </div>

            <!-- Template Visual Preview -->
            <div class="col-12 col-md-6">
              <q-card class="full-height">
                <q-card-section>
                  <div class="text-subtitle2 q-mb-md">
                    Visual Preview
                    <q-btn
                      flat
                      size="sm"
                      icon="refresh"
                      @click="refreshPreview"
                      class="q-ml-sm"
                    >
                      <q-tooltip>Refresh Preview</q-tooltip>
                    </q-btn>
                  </div>
                  <div class="preview-container">
                    <div
                      v-if="previewTemplate?.template_type === 'html'"
                      v-html="renderedPreview"
                      class="html-preview"
                    ></div>
                    <div
                      v-else-if="previewTemplate?.template_type === 'vue'"
                      class="vue-preview"
                    >
                      <div class="vue-warning">
                        <q-icon
                          name="info"
                          size="24px"
                          color="info"
                          class="q-mr-sm"
                        />
                        <span
                          >Vue templates require compilation. Showing code
                          structure only.</span
                        >
                      </div>
                      <div
                        class="vue-structure"
                        v-html="vueStructurePreview"
                      ></div>
                    </div>
                    <div v-else class="error-preview">
                      <q-icon name="error" size="48px" color="negative" />
                      <p>Unable to preview this template type</p>
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn
            flat
            label="Download"
            icon="download"
            @click="downloadCurrentTemplate"
            color="primary"
          />
          <q-btn
            flat
            label="Use Template"
            icon="check"
            @click="useCurrentTemplate"
            color="positive"
          />
          <q-btn flat label="Close" @click="closePreview" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useQuasar } from "quasar";
import { useTemplateStore } from "src/stores/template";
import { InvoiceTemplate } from "src/types/invoice";
import TemplateUploader from "./TemplateUploader.vue";

const $q = useQuasar();
const templateStore = useTemplateStore();

const showUploadDialog = ref(false);
const showPreviewDialog = ref(false);
const previewTemplate = ref<InvoiceTemplate | null>(null);
const templateContent = ref<string>("");
const loadingPreview = ref(false);

const templates = computed(() => templateStore.templates);
const selectedTemplate = computed(() => templateStore.selectedTemplate);

// Computed properties for preview
const highlightedCode = computed(() => {
  if (!templateContent.value) return "";

  // Simple syntax highlighting for HTML/Vue
  return templateContent.value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/(".*?")/g, '<span style="color: #22c55e;">$1</span>')
    .replace(/(&lt;\/?[\w-]+)/g, '<span style="color: #3b82f6;">$1</span>')
    .replace(/(&gt;)/g, '<span style="color: #3b82f6;">$1</span>');
});

const renderedPreview = computed(() => {
  if (
    !templateContent.value ||
    previewTemplate.value?.template_type !== "html"
  ) {
    return "";
  }

  // Replace template variables with sample data for preview
  let preview = templateContent.value;

  const sampleData = {
    company_name: "Sample Company Inc.",
    customer_name: "John Doe",
    invoice_number: "INV-001",
    invoice_date: new Date().toLocaleDateString(),
    total_amount: "1,250.00",
    invoice_type: "product_selling",
    invoice_type_display: "Product Selling",
    items: [
      {
        name: "Web Development",
        quantity: 1,
        price: "1000.00",
        total: "1000.00",
      },
      {
        name: "Design Services",
        quantity: 1,
        price: "250.00",
        total: "250.00",
      },
    ],
    additional_notes: "Thank you for your business!",
    terms_conditions: "Payment due within 30 days.",
  };

  // Replace common template variables
  Object.entries(sampleData).forEach(([key, value]) => {
    const regex = new RegExp(`{{\\s*${key}\\s*}}`, "g");
    preview = preview.replace(regex, String(value));
  });

  // Handle items loop (simplified)
  preview = preview.replace(
    /{{#each items}}[\s\S]*?{{\/each}}/g,
    sampleData.items
      .map(
        (item) =>
          `<tr><td>${item.name}</td><td>${item.quantity}</td><td>$${item.price}</td><td>$${item.total}</td></tr>`
      )
      .join("")
  );

  return preview;
});

const vueStructurePreview = computed(() => {
  if (
    !templateContent.value ||
    previewTemplate.value?.template_type !== "vue"
  ) {
    return "";
  }

  // Extract template section from Vue SFC
  const templateMatch = templateContent.value.match(
    /<template>([\s\S]*?)<\/template>/
  );
  if (templateMatch) {
    return highlightedCode.value;
  }

  return "<p>Vue Single File Component structure detected</p>";
});

const selectTemplate = (template: InvoiceTemplate) => {
  templateStore.selectTemplate(template);
  $q.notify({
    type: "positive",
    message: `Template "${template.name}" selected`,
  });
};

const selectDefaultTemplate = () => {
  templateStore.selectTemplate(null);
  $q.notify({
    type: "positive",
    message: "Default template selected",
  });
};

const previewTemplateHandler = async (template: InvoiceTemplate) => {
  try {
    loadingPreview.value = true;
    previewTemplate.value = template;

    // Fetch template content from Supabase Storage
    const response = await fetch(template.preview_url || template.file_path);
    if (!response.ok) {
      throw new Error("Failed to fetch template content");
    }

    templateContent.value = await response.text();
    showPreviewDialog.value = true;
  } catch (error) {
    console.error("Error loading template for preview:", error);
    $q.notify({
      type: "negative",
      message: "Failed to load template for preview",
    });
  } finally {
    loadingPreview.value = false;
  }
};

const downloadTemplate = (template: InvoiceTemplate) => {
  window.open(template.preview_url || template.file_path, "_blank");
};

const downloadCurrentTemplate = () => {
  if (previewTemplate.value) {
    downloadTemplate(previewTemplate.value);
  }
};

const useCurrentTemplate = () => {
  if (previewTemplate.value) {
    selectTemplate(previewTemplate.value);
    closePreview();
  }
};

const closePreview = () => {
  showPreviewDialog.value = false;
  previewTemplate.value = null;
  templateContent.value = "";
};

const refreshPreview = () => {
  if (previewTemplate.value) {
    previewTemplateHandler(previewTemplate.value);
  }
};

const getTemplateTypeColor = (type: string | undefined) => {
  switch (type) {
    case "vue":
      return "positive";
    case "html":
      return "info";
    default:
      return "grey";
  }
};

const confirmDeleteTemplate = (template: InvoiceTemplate) => {
  $q.dialog({
    title: "Delete Template",
    message: `Are you sure you want to delete "${template.name}"? This action cannot be undone.`,
    cancel: true,
    persistent: true,
    color: "negative",
  }).onOk(async () => {
    try {
      await templateStore.deleteTemplate(template.id);
      $q.notify({
        type: "positive",
        message: "Template deleted successfully",
      });
    } catch (error) {
      $q.notify({
        type: "negative",
        message: "Error deleting template",
      });
    }
  });
};

const onTemplateUploaded = () => {
  $q.notify({
    type: "positive",
    message: "Template uploaded successfully!",
  });
};

onMounted(() => {
  templateStore.loadTemplates();
});

// Update the previewTemplate call
const previewTemplateMethod = previewTemplateHandler;
</script>

<style scoped>
.template-card {
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.template-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.template-card.selected {
  border-color: var(--q-primary);
  background-color: rgba(25, 118, 210, 0.05);
}

.preview-dialog {
  height: 100vh;
}

.code-container {
  background: #1e1e1e;
  border-radius: 8px;
  padding: 16px;
  overflow: auto;
  max-height: calc(100vh - 300px);
}

.code-container pre {
  margin: 0;
  color: #d4d4d4;
  font-family: "Courier New", monospace;
  font-size: 12px;
  line-height: 1.4;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.preview-container {
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  padding: 16px;
  background: white;
  overflow: auto;
  max-height: calc(100vh - 300px);
}

.html-preview {
  font-family: Arial, sans-serif;
  line-height: 1.6;
}

.vue-preview {
  text-align: center;
  padding: 20px;
}

.vue-warning {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e3f2fd;
  border: 1px solid #2196f3;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  color: #1976d2;
}

.vue-structure {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  text-align: left;
}

.error-preview {
  text-align: center;
  padding: 40px;
  color: #666;
}
</style>
