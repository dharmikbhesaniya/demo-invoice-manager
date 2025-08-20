<template>
  <div class="invoice-preview">
    <q-card>
      <q-card-section>
        <div class="row justify-between items-center">
          <div class="text-h6">Invoice Preview</div>
          <div class="q-gutter-sm">
            <q-btn
              color="primary"
              icon="picture_as_pdf"
              label="Download PDF"
              @click="downloadPDF"
              :loading="downloading"
            />
          </div>
        </div>
      </q-card-section>

      <q-card-section>
        <div
          ref="invoiceContent"
          class="invoice-content"
          v-html="renderedTemplate"
        />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { useInvoice } from "src/composables/useInvoice";
import { useInvoiceStore } from "src/stores/invoice";
import { useTemplateStore } from "src/stores/template";
import { generatePDF } from "src/utils/pdf";
import { computed, ref } from "vue";

const invoiceStore = useInvoiceStore();
const templateStore = useTemplateStore();
const { formatCurrency } = useInvoice();

const invoiceContent = ref<HTMLElement>();
const downloading = ref(false);

const invoice = computed(() => invoiceStore.currentInvoice);
const selectedTemplate = computed(() => templateStore.selectedTemplate);

const renderedTemplate = computed(() => {
  if (!selectedTemplate.value) {
    return getDefaultTemplate();
  }

  // Here you would load and render the custom template
  // For now, using the default template
  return getDefaultTemplate();
});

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
}
</style>
