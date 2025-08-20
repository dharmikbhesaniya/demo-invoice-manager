<template>
  <div class="invoice-preview">
    <q-card>
      <q-card-section>
        <div class="row justify-between items-center">
          <div class="text-h6">Invoice Preview</div>
          <div class="q-gutter-sm">
            <q-btn
              color="secondary"
              icon="refresh"
              label="Refresh"
              @click="refreshPreview"
              :loading="loading"
              outline
            />
            <q-btn
              color="primary"
              icon="picture_as_pdf"
              label="Download PDF"
              @click="downloadPDF"
              :loading="downloading"
            />
          </div>
        </div>

        <!-- Template Info -->
        <div class="row q-mt-sm" v-if="selectedTemplate">
          <div class="col">
            <q-chip
              :color="getTemplateTypeColor(selectedTemplate.template_type)"
              text-color="white"
              icon="article"
            >
              Using: {{ selectedTemplate.name }} ({{
                selectedTemplate.template_type.toUpperCase()
              }})
            </q-chip>
          </div>
        </div>
        <div class="row q-mt-sm" v-else>
          <div class="col">
            <q-chip color="primary" text-color="white" icon="description">
              Using: Default Template
            </q-chip>
          </div>
        </div>
      </q-card-section>

      <q-card-section>
        <div class="relative-position">
          <!-- Loading Overlay -->
          <q-inner-loading :showing="loading" color="primary" />

          <div
            ref="invoiceContent"
            class="invoice-content"
            v-html="renderedTemplate"
          />
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { useQuasar } from "quasar";
import { useInvoice } from "src/composables/useInvoice";
import { useInvoiceStore } from "src/stores/invoice";
import { useTemplateStore } from "src/stores/template";
import { generatePDF } from "src/utils/pdf";
import { computed, ref, watch } from "vue";

const $q = useQuasar();
const invoiceStore = useInvoiceStore();
const templateStore = useTemplateStore();
const { formatCurrency } = useInvoice();

const invoiceContent = ref<HTMLElement>();
const downloading = ref(false);
const loading = ref(false);
const customTemplateContent = ref<string>("");

const invoice = computed(() => invoiceStore.currentInvoice);
const selectedTemplate = computed(() => templateStore.selectedTemplate);

// Watch for template changes and load content
watch(
  selectedTemplate,
  async (newTemplate) => {
    if (newTemplate) {
      await loadCustomTemplateContent(newTemplate);
    } else {
      customTemplateContent.value = "";
    }
  },
  { immediate: true }
);

const renderedTemplate = computed(() => {
  if (selectedTemplate.value && customTemplateContent.value) {
    return renderCustomTemplate();
  }
  return getDefaultTemplate();
});

// Load custom template content from Supabase
const loadCustomTemplateContent = async (template: any) => {
  if (!template.preview_url) return;

  loading.value = true;
  try {
    const response = await fetch(template.preview_url);
    if (!response.ok) {
      throw new Error(`Failed to load template: ${response.statusText}`);
    }

    const content = await response.text();
    customTemplateContent.value = content;
  } catch (error) {
    console.error("Error loading template:", error);
    $q.notify({
      type: "negative",
      message: `Failed to load template: ${template.name}`,
    });
    customTemplateContent.value = "";
  } finally {
    loading.value = false;
  }
};

// Handle conditional sections with proper parsing
const handleConditionals = (template: string, data: any) => {
  let result = template;

  // Handle {{#if variable}} syntax
  const ifPattern = /\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g;

  result = result.replace(ifPattern, (match, variableName, content) => {
    const value = data[variableName];
    // Show content only if value exists and is not empty
    if (
      value &&
      value !== "" &&
      value !== "0" &&
      value !== 0 &&
      value !== "undefined" &&
      value !== null
    ) {
      // Process nested conditionals within this block
      return handleConditionals(content, data);
    }
    return ""; // Hide the content if condition is false
  });

  // Handle {{#each array}} syntax
  const eachPattern = /\{\{#each\s+(\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g;

  result = result.replace(eachPattern, (match, arrayName, itemTemplate) => {
    const array = data[arrayName];
    if (Array.isArray(array) && array.length > 0) {
      return array
        .map((item, index) => {
          let itemHtml = itemTemplate;

          // Handle object properties
          if (typeof item === "object") {
            Object.keys(item).forEach((key) => {
              const regex = new RegExp(`\\{\\{${key}\\}\\}`, "g");
              itemHtml = itemHtml.replace(regex, String(item[key] || ""));
            });
          } else {
            // Replace {{this}} with the item value for simple arrays
            itemHtml = itemHtml.replace(/\{\{this\}\}/g, String(item));
          }

          return itemHtml;
        })
        .join("");
    }
    return ""; // Hide if array is empty or doesn't exist
  });

  return result;
};

// Handle different item array syntaxes
const handleItemsArray = (template: string, items: any[]) => {
  let result = template;

  // Handle {{#each items}} syntax (Handlebars)
  const handlebarsMatch = result.match(
    /\{\{#each\s+items\}\}([\s\S]*?)\{\{\/each\}\}/g
  );
  if (handlebarsMatch) {
    handlebarsMatch.forEach((match) => {
      const itemTemplate = match
        .replace(/\{\{#each\s+items\}\}/, "")
        .replace(/\{\{\/each\}\}/, "");
      const renderedItems = items
        .map((item) => {
          let itemHtml = itemTemplate;
          itemHtml = itemHtml.replace(/\{\{name\}\}/g, item.name || "");
          itemHtml = itemHtml.replace(
            /\{\{quantity\}\}/g,
            String(item.quantity || 0)
          );
          itemHtml = itemHtml.replace(
            /\{\{price\}\}/g,
            formatCurrency(item.price || 0)
          );
          itemHtml = itemHtml.replace(
            /\{\{total\}\}/g,
            formatCurrency(item.total || 0)
          );
          return itemHtml;
        })
        .join("");
      result = result.replace(match, renderedItems);
    });
  }

  return result;
};

// Render custom template with invoice data
const renderCustomTemplate = () => {
  if (!customTemplateContent.value) return "";

  let rendered = customTemplateContent.value;
  const inv = invoice.value;

  console.log("Starting template rendering...");
  console.log("Original template length:", rendered.length);

  // Prepare data for template replacement
  const templateData = {
    // Basic invoice data
    company_name: inv.company_name || "Your Company",
    customer_name: inv.customer_name || "Customer Name",
    invoice_number: inv.invoice_number || "INV-0001",
    invoice_date: new Date(inv.invoice_date).toLocaleDateString(),
    invoice_type: inv.invoice_type || "product_selling",
    invoice_type_display: (inv.invoice_type || "product_selling")
      .replace("_", " ")
      .toUpperCase(),
    total_amount: formatCurrency(inv.total_amount || 0),
    subtotal: formatCurrency(inv.total_amount || 0),
    additional_notes: inv.additional_notes || "",
    terms_conditions: inv.terms_conditions || "",

    // Calculated fields
    due_date: calculateDueDate(inv.invoice_date),
    current_date: new Date().toLocaleDateString(),

    // Conditional fields with actual empty checks
    customer_email:
      inv.customer_email && inv.customer_email.trim() !== ""
        ? inv.customer_email
        : "",
    customer_phone:
      inv.customer_phone && inv.customer_phone.trim() !== ""
        ? inv.customer_phone
        : "",
    po_number:
      inv.po_number && inv.po_number.trim() !== "" ? inv.po_number : "",
    tax_amount:
      inv.tax_amount && inv.tax_amount > 0
        ? formatCurrency(inv.tax_amount)
        : "",
    discount_amount:
      inv.discount_amount && inv.discount_amount > 0
        ? formatCurrency(inv.discount_amount)
        : "",

    // Bank details - only if they exist
    bank_name:
      inv.bank_name && inv.bank_name.trim() !== "" ? inv.bank_name : "",
    account_number:
      inv.account_number && inv.account_number.trim() !== ""
        ? inv.account_number
        : "",
    routing_number:
      inv.routing_number && inv.routing_number.trim() !== ""
        ? inv.routing_number
        : "",
    swift_code:
      inv.swift_code && inv.swift_code.trim() !== "" ? inv.swift_code : "",
    iban: inv.iban && inv.iban.trim() !== "" ? inv.iban : "",
    account_holder:
      inv.account_holder && inv.account_holder.trim() !== ""
        ? inv.account_holder
        : "",

    // Company details
    company_address:
      inv.company_address || "123 Business Street, City, State 12345",
    company_phone: inv.company_phone || "+1 (555) 123-4567",
    company_email: inv.company_email || "info@company.com",
    company_website:
      inv.company_website && inv.company_website.trim() !== ""
        ? inv.company_website
        : "",

    // Payment methods
    payment_methods:
      Array.isArray(inv.payment_methods) && inv.payment_methods.length > 0
        ? inv.payment_methods
        : [],

    // Items array
    items: inv.items || [],
  };

  console.log("Template data prepared:", Object.keys(templateData));

  // STEP 1: Handle conditionals FIRST
  rendered = handleConditionals(rendered, templateData);
  console.log("After conditionals processed");

  // STEP 2: Handle items array
  rendered = handleItemsArray(rendered, templateData.items);
  console.log("After items array processed");

  // STEP 3: Replace remaining template variables
  Object.entries(templateData).forEach(([key, value]) => {
    if (key !== "items" && key !== "payment_methods") {
      // Skip arrays, they're handled separately
      // Handle {{variable}} syntax (Handlebars/Mustache)
      const regex1 = new RegExp("\\{\\{\\s*" + key + "\\s*\\}\\}", "g");
      rendered = rendered.replace(regex1, String(value));

      // Handle {{ invoice.variable }} syntax (Vue-like)
      const regex2 = new RegExp(
        "\\{\\{\\s*invoice\\." + key + "\\s*\\}\\}",
        "g"
      );
      rendered = rendered.replace(regex2, String(value));
    }
  });

  console.log("After variable replacement");

  // If it's a Vue template, extract only the template section
  if (selectedTemplate.value?.template_type === "vue") {
    const templateMatch = rendered.match(/<template>([\s\S]*?)<\/template>/);
    if (templateMatch) {
      rendered = templateMatch[1] as string;
      console.log("Extracted Vue template section");
    }
  }

  console.log("Final rendered template length:", rendered.length);

  return rendered;
};

// Default template function
const getDefaultTemplate = () => {
  const inv = invoice.value;

  return `
    <div class="invoice-template" style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #333; margin-bottom: 10px;">INVOICE</h1>
        <p style="color: #666; margin: 0;">Invoice #${inv.invoice_number}</p>
      </div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
        <div>
          <h3 style="color: #333; margin-bottom: 10px;">From:</h3>
          <p style="margin: 0; font-weight: bold;">${inv.company_name}</p>
        </div>
        <div style="text-align: right;">
          <h3 style="color: #333; margin-bottom: 10px;">To:</h3>
          <p style="margin: 0; font-weight: bold;">${inv.customer_name}</p>
        </div>
      </div>
      
      <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
        <div>
          <p style="margin: 5px 0;"><strong>Invoice Date:</strong> ${new Date(
            inv.invoice_date
          ).toLocaleDateString()}</p>
          <p style="margin: 5px 0;"><strong>Invoice Type:</strong> ${inv.invoice_type
            .replace("_", " ")
            .toUpperCase()}</p>
        </div>
      </div>
      
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
        <thead>
          <tr style="background-color: #f5f5f5;">
            <th style="border: 1px solid #ddd; padding: 12px; text-align: left;">Item</th>
            <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Quantity</th>
            <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Price</th>
            <th style="border: 1px solid #ddd; padding: 12px; text-align: right;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${inv.items
            .map(
              (item) => `
            <tr>
              <td style="border: 1px solid #ddd; padding: 12px;">${
                item.name
              }</td>
              <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${
                item.quantity
              }</td>
              <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${formatCurrency(
                item.price
              )}</td>
              <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${formatCurrency(
                item.total
              )}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
        <tfoot>
          <tr style="background-color: #f5f5f5; font-weight: bold;">
            <td colspan="3" style="border: 1px solid #ddd; padding: 12px; text-align: right;">Total Amount:</td>
            <td style="border: 1px solid #ddd; padding: 12px; text-align: right;">${formatCurrency(
              inv.total_amount
            )}</td>
          </tr>
        </tfoot>
      </table>
      
      ${
        inv.additional_notes
          ? `
        <div style="margin-bottom: 20px;">
          <h4 style="color: #333; margin-bottom: 10px;">Additional Notes:</h4>
          <p style="margin: 0; color: #666;">${inv.additional_notes}</p>
        </div>
      `
          : ""
      }
      
      ${
        inv.terms_conditions
          ? `
        <div>
          <h4 style="color: #333; margin-bottom: 10px;">Terms and Conditions:</h4>
          <p style="margin: 0; color: #666; font-size: 14px;">${inv.terms_conditions}</p>
        </div>
      `
          : ""
      }
    </div>
  `;
};

// Helper functions
const calculateDueDate = (invoiceDate: string) => {
  const date = new Date(invoiceDate);
  date.setDate(date.getDate() + 30); // 30 days from invoice date
  return date.toLocaleDateString();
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

const refreshPreview = async () => {
  if (selectedTemplate.value) {
    await loadCustomTemplateContent(selectedTemplate.value);
  }
};

const downloadPDF = async () => {
  if (!invoiceContent.value) return;

  downloading.value = true;
  try {
    await generatePDF(
      invoiceContent.value,
      `invoice-${invoice.value.invoice_number}.pdf`
    );
  } catch (error) {
    console.error("Error generating PDF:", error);
    $q.notify({
      type: "negative",
      message: "Failed to generate PDF",
    });
  } finally {
    downloading.value = false;
  }
};
</script>

<style scoped>
.invoice-preview {
  max-width: 100%;
}

.invoice-content {
  background: white;
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  min-height: 400px;
}
</style>
