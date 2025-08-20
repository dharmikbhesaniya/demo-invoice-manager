<template>
  <div class="invoice-editor">
    <q-splitter v-model="splitterModel" style="height: calc(100vh - 120px)">
      <!-- Left Panel - Form -->
      <template v-slot:before>
        <div class="editor-panel">
          <q-scroll-area style="height: 100%">
            <div class="q-pa-md">
              <!-- Header Actions -->
              <div class="row items-center justify-between q-mb-lg">
                <div class="text-h5">Edit Invoice</div>
                <div class="row q-gutter-sm">
                  <q-btn color="primary" icon="save" label="Save" @click="saveInvoice" unelevated />
                  <q-btn
                    color="secondary"
                    icon="download"
                    label="Download PDF"
                    @click="downloadPDF"
                    unelevated
                  />
                </div>
              </div>

              <!-- Template Selector -->
              <q-card class="q-mb-md">
                <q-card-section>
                  <div class="text-subtitle1 q-mb-md">Choose Template</div>
                  <div class="row q-gutter-sm">
                    <q-btn
                      v-for="template in invoiceStore.templates"
                      :key="template.id"
                      :color="currentInvoice.templateId === template.id ? 'primary' : 'grey-3'"
                      :text-color="currentInvoice.templateId === template.id ? 'white' : 'black'"
                      :label="template.name"
                      @click="currentInvoice.templateId = template.id"
                      class="template-btn"
                    />
                  </div>
                </q-card-section>
              </q-card>

              <!-- Forms -->
              <InvoiceForm :invoice="currentInvoice" class="q-mb-md" />
              <InvoiceItems :invoice="currentInvoice" class="q-mb-md" />
              <InvoiceNotes :invoice="currentInvoice" />
            </div>
          </q-scroll-area>
        </div>
      </template>

      <!-- Right Panel - Preview -->
      <template v-slot:after>
        <div class="preview-panel">
          <q-scroll-area style="height: 100%">
            <div class="preview-container">
              <div class="preview-header q-pa-md">
                <div class="text-h6">Live Preview</div>
                <q-btn
                  icon="fullscreen"
                  flat
                  round
                  @click="openFullPreview"
                  title="Full Screen Preview"
                />
              </div>
              <div class="preview-content">
                <InvoicePreview :invoice="currentInvoice" :preview-mode="true" />
              </div>
            </div>
          </q-scroll-area>
        </div>
      </template>
    </q-splitter>

    <!-- Full Preview Dialog -->
    <q-dialog v-model="showFullPreview" maximized>
      <q-card>
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">Invoice Preview</div>
          <q-space />
          <q-btn
            color="primary"
            icon="download"
            label="Download PDF"
            @click="downloadPDF"
            class="q-mr-sm"
          />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-card-section class="q-pt-none" style="height: calc(100vh - 80px)">
          <q-scroll-area style="height: 100%">
            <InvoicePreview :invoice="currentInvoice" />
          </q-scroll-area>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import InvoiceForm from './InvoiceForm.vue';
import InvoiceItems from './InvoiceItems.vue';
import InvoiceNotes from './InvoiceNotes.vue';
import InvoicePreview from './InvoicePreview.vue';
import { useInvoiceStore } from 'src/stores/invoiceStore';
import { Invoice } from 'src/types/invoice';
import { generatePDF } from 'src/utils/pdfGenerator';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const invoiceStore = useInvoiceStore();

const splitterModel = ref(50);
const showFullPreview = ref(false);
const currentInvoice = ref<Invoice>(invoiceStore.createNewInvoice());

onMounted(() => {
  const invoiceId = route.params.id as string;
  if (invoiceId && invoiceId !== 'new') {
    const existingInvoice = invoiceStore.getInvoiceById(invoiceId);
    if (existingInvoice) {
      currentInvoice.value = { ...existingInvoice };
    } else {
      $q.notify({
        type: 'negative',
        message: 'Invoice not found',
        position: 'top',
      });
      void router.push('/invoices');
    }
  }
});

const saveInvoice = () => {
  try {
    invoiceStore.saveInvoice(currentInvoice.value);
    $q.notify({
      type: 'positive',
      message: 'Invoice saved successfully',
      position: 'top',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: 'Error saving invoice',
      position: 'top',
    });
  }
};

const downloadPDF = async () => {
  try {
    // Get the preview HTML
    const previewElement = document.querySelector('.invoice-preview');
    if (!previewElement) {
      throw new Error('Preview not found');
    }

    const templateHtml = previewElement.innerHTML;
    await generatePDF(currentInvoice.value, templateHtml);
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: 'Error generating PDF',
      position: 'top',
    });
  }
};

const openFullPreview = () => {
  showFullPreview.value = true;
};
</script>

<style scoped>
.invoice-editor {
  height: 100%;
}

.editor-panel {
  background: #f5f5f5;
  height: 100%;
}

.preview-panel {
  background: white;
  height: 100%;
}

.preview-container {
  height: 100%;
}

.preview-header {
  background: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preview-content {
  padding: 20px;
  background: #f0f0f0;
  min-height: calc(100% - 80px);
}

.template-btn {
  min-width: 100px;
}
</style>
