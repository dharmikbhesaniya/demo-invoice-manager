<template>
  <div class="invoice-preview">
    <div class="preview-toolbar q-mb-lg">
      <div class="flex items-center justify-between">
        <div class="flex items-center q-gutter-sm">
          <q-btn
            icon="zoom_in"
            flat
            round
            @click="zoomIn"
            :disable="zoom >= 150"
          />
          <span class="text-body2">{{ zoom }}%</span>
          <q-btn
            icon="zoom_out"
            flat
            round
            @click="zoomOut"
            :disable="zoom <= 50"
          />
          <q-separator vertical inset />
          <q-btn icon="fit_screen" flat @click="fitToWidth" label="Fit Width" />
        </div>

        <div class="flex q-gutter-sm">
          <q-btn
            color="primary"
            icon="download"
            label="Download PDF"
            @click="downloadPdf"
            :loading="downloading"
          />
          <q-btn
            color="secondary"
            icon="edit"
            label="Edit"
            @click="$emit('edit')"
          />
        </div>
      </div>
    </div>

    <div class="preview-container" ref="previewContainer">
      <div
        class="preview-content"
        :style="{
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top left',
        }"
        ref="previewContent"
      >
        <div
          v-if="renderedHtml"
          v-html="renderedHtml"
          class="invoice-document"
        ></div>
        <div v-else class="preview-placeholder">
          <q-icon name="description" size="4rem" color="grey-5" />
          <p class="text-grey-6 q-mt-md">
            Select a template to preview your invoice
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Invoice } from "src/types/invoice";
import { InvoiceTemplate } from "src/types/template";
import { computed, nextTick, ref, watch } from "vue";
import { usePdfGenerator } from "../composables/usePdfGenerator";
import { useTemplateStore } from "../stores/template";

interface Props {
  invoice: Invoice;
  template?: InvoiceTemplate;
}

interface Emits {
  (e: "edit"): void;
  (e: "download"): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const templateStore = useTemplateStore();
const { generatePdf, loading: downloading } = usePdfGenerator();

// State
const zoom = ref(100);
const previewContainer = ref<HTMLElement>();
const previewContent = ref<HTMLElement>();

// Computed
const selectedTemplate = computed(
  () => props.template || templateStore.selectedTemplate
);

const renderedHtml = computed(() => {
  if (!props.invoice || !selectedTemplate.value) return null;
  return renderTemplate(selectedTemplate.value.htmlContent, props.invoice);
});

// Methods
const zoomIn = () => {
  zoom.value = Math.min(zoom.value + 25, 150);
};

const zoomOut = () => {
  zoom.value = Math.max(zoom.value - 25, 50);
};

const fitToWidth = async () => {
  await nextTick();
  if (previewContainer.value && previewContent.value) {
    const containerWidth = previewContainer.value.clientWidth - 40; // Account for padding
    const contentWidth = 800; // Assume A4 width in pixels
    const fitZoom = Math.floor((containerWidth / contentWidth) * 100);
    zoom.value = Math.max(Math.min(fitZoom, 150), 50);
  }
};

const downloadPdf = async () => {
  if (!props.invoice || !selectedTemplate.value) return;

  await generatePdf(props.invoice, selectedTemplate.value, true);
  emit("download");
};

const renderTemplate = (template: string, invoice: Invoice): string => {
  let rendered = template;

  // Replace basic variables
  const variables = {
    "{{companyName}}": invoice.companyName,
    "{{invoiceNumber}}": invoice.invoiceNumber,
    "{{invoiceDate}}": invoice.invoiceDate.toLocaleDateString(),
    "{{customerName}}": invoice.customerName,
    "{{customerAddress}}": invoice.customerAddress || "",
    "{{customerEmail}}": invoice.customerEmail || "",
    "{{customerPhone}}": invoice.customerPhone || "",
    "{{subtotal}}": formatCurrency(invoice.subtotal, invoice.currency),
    "{{taxRate}}": `${invoice.taxRate}%`,
    "{{taxAmount}}": formatCurrency(invoice.taxAmount, invoice.currency),
    "{{totalAmount}}": formatCurrency(invoice.totalAmount, invoice.currency),
    "{{additionalNotes}}": invoice.additionalNotes || "",
    "{{termsAndConditions}}": invoice.termsAndConditions || "",
    "{{currency}}": invoice.currency,
    "{{dueDate}}": invoice.dueDate?.toLocaleDateString() || "",
    "{{paymentMethod}}": invoice.paymentMethod || "",
  };

  // Replace all variables
  Object.entries(variables).forEach(([key, value]) => {
    rendered = rendered.replace(new RegExp(key, "g"), value.toString());
  });

  // Handle items array
  rendered = renderItems(rendered, invoice.items, invoice.currency);

  return rendered;
};

const renderItems = (
  template: string,
  items: Invoice["items"],
  currency: string
): string => {
  const itemsRegex = /{{#items}}([\s\S]*?){{\/items}}/g;
  const match = itemsRegex.exec(template);

  if (!match) return template;

  const itemTemplate = match[1];
  let itemsHtml = "";

  items.forEach(
    (
      item: {
        name: string;
        quantity: { toString: () => string };
        price: number;
        total: number;
      },
      index: number
    ) => {
      let itemHtml = itemTemplate;
      if (itemHtml) {
        itemHtml = itemHtml.replace(/{{index}}/g, (index + 1).toString());
        itemHtml = itemHtml.replace(/{{name}}/g, item.name);
        itemHtml = itemHtml.replace(/{{quantity}}/g, item.quantity.toString());
        itemHtml = itemHtml.replace(
          /{{price}}/g,
          formatCurrency(item.price, currency)
        );
        itemHtml = itemHtml.replace(
          /{{total}}/g,
          formatCurrency(item.total, currency)
        );
        itemsHtml += itemHtml;
      }
    }
  );

  return template.replace(itemsRegex, itemsHtml);
};

const formatCurrency = (amount: number, currency: string): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
};

// Initialize fit to width on mount
watch(
  () => props.invoice,
  () => {
    nextTick(() => fitToWidth());
  },
  { immediate: true }
);
</script>

<style scoped>
.invoice-preview {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.preview-container {
  flex: 1;
  overflow: auto;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 20px;
  background: #f5f5f5;
  min-height: 600px;
}

.preview-content {
  background: white;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  margin: 0 auto;
  min-height: 800px;
}

.invoice-document {
  padding: 40px;
  font-family: "Roboto", sans-serif;
  line-height: 1.6;
  color: #333;
}

.preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
}

.preview-toolbar {
  background: white;
  padding: 16px;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
}

/* Default invoice styles */
:deep(.invoice-document) h1 {
  color: #2c3e50;
  margin-bottom: 20px;
}

:deep(.invoice-document) .invoice-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #3498db;
}

:deep(.invoice-document) .invoice-details {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30px;
}

:deep(.invoice-document) table {
  width: 100%;
  border-collapse: collapse;
  margin: 20px 0;
}

:deep(.invoice-document) th,
:deep(.invoice-document) td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

:deep(.invoice-document) th {
  background-color: #3498db;
  color: white;
}

:deep(.invoice-document) .totals {
  margin-top: 20px;
  text-align: right;
}

:deep(.invoice-document) .total-amount {
  font-size: 1.2em;
  font-weight: bold;
  color: #2c3e50;
}
</style>
