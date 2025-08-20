<template>
    <div class="invoice-editor">
      <div class="editor-header q-pa-lg bg-white shadow-1">
        <div class="flex items-center justify-between">
          <div class="flex items-center q-gutter-md">
            <q-btn
              flat
              round
              icon="arrow_back"
              @click="$router.back()"
            />
            <div>
              <h5 class="text-h5 q-ma-none">
                {{ isEditing ? 'Edit Invoice' : 'Create New Invoice' }}
              </h5>
              <p class="text-caption text-grey-6 q-ma-none q-mt-xs">
                {{ currentInvoice?.invoiceNumber || 'New Invoice' }}
              </p>
            </div>
          </div>
          
          <div class="flex items-center q-gutter-sm">
            <q-btn-dropdown
              color="primary"
              icon="save"
              label="Save"
              :loading="saving"
            >
              <q-list>
                <q-item clickable v-close-popup @click="saveDraft">
                  <q-item-section avatar>
                    <q-icon name="drafts" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Save as Draft</q-item-label>
                    <q-item-label caption>Keep working later</q-item-label>
                  </q-item-section>
                </q-item>
                
                <q-item clickable v-close-popup @click="saveAndFinalize">
                  <q-item-section avatar>
                    <q-icon name="check_circle" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Save & Finalize</q-item-label>
                    <q-item-label caption>Mark as ready to send</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-btn-dropdown>
            
            <q-btn
              outline
              color="secondary"
              icon="visibility"
              label="Preview"
              @click="showPreview = true"
              :disable="!canPreview"
            />
          </div>
        </div>
      </div>
  
      <div class="editor-content">
        <div class="row no-wrap" style="height: calc(100vh - 120px);">
          <!-- Left Panel - Form -->
          <div class="col-7 q-pa-lg overflow-auto">
            <q-stepper
              v-model="currentStep"
              color="primary"
              animated
              flat
              bordered
              class="bg-transparent"
            >
              <!-- Step 1: Invoice Details -->
              <q-step
                :name="1"
                title="Invoice Details"
                icon="description"
                :done="step1Complete"
              >
                <invoice-form
                  :invoice="currentInvoice"
                  @submit="onFormSubmit"
                  @save-draft="onSaveDraft"
                  @cancel="onCancel"
                />
                
                <div class="stepper-actions q-mt-lg">
                  <q-btn
                    color="primary"
                    label="Continue"
                    @click="nextStep"
                    :disable="!step1Complete"
                  />
                </div>
              </q-step>
  
              <!-- Step 2: Select Template -->
              <q-step
                :name="2"
                title="Select Template"
                icon="style"
                :done="step2Complete"
              >
                <template-selector
                  @template-selected="onTemplateSelected"
                />
                
                <div class="stepper-actions q-mt-lg">
                  <q-btn
                    flat
                    color="primary"
                    label="Back"
                    @click="previousStep"
                  />
                  <q-btn
                    color="primary"
                    label="Continue"
                    @click="nextStep"
                    :disable="!step2Complete"
                    class="q-ml-sm"
                  />
                </div>
              </q-step>
  
              <!-- Step 3: Preview & Finalize -->
              <q-step
                :name="3"
                title="Preview & Finalize"
                icon="preview"
                :done="step3Complete"
              >
                <div class="preview-section">
                  <div class="text-h6 q-mb-md">Final Review</div>
                  <p class="text-body2 text-grey-6 q-mb-lg">
                    Review your invoice details and preview the final output before saving.
                  </p>
  
                  <div class="invoice-summary bg-grey-1 q-pa-lg rounded-borders q-mb-lg">
                    <div class="row q-gutter-lg">
                      <div class="col">
                        <div class="text-caption text-grey-7">Invoice Number</div>
                        <div class="text-subtitle1">{{ currentInvoice?.invoiceNumber }}</div>
                      </div>
                      <div class="col">
                        <div class="text-caption text-grey-7">Customer</div>
                        <div class="text-subtitle1">{{ currentInvoice?.customerName }}</div>
                      </div>
                      <div class="col">
                        <div class="text-caption text-grey-7">Total Amount</div>
                        <div class="text-subtitle1 text-primary">
                          {{ formatCurrency(currentInvoice?.totalAmount || 0, currentInvoice?.currency || 'USD') }}
                        </div>
                      </div>
                      <div class="col">
                        <div class="text-caption text-grey-7">Template</div>
                        <div class="text-subtitle1">{{ selectedTemplate?.name }}</div>
                      </div>
                    </div>
                  </div>
  
                  <div class="text-h6 q-mb-md">Invoice Status</div>
                  <q-option-group
                    v-model="invoiceStatus"
                    :options="statusOptions"
                    color="primary"
                    class="q-mb-lg"
                  />
  
                  <div class="final-actions">
                    <q-btn
                      color="orange"
                      icon="drafts"
                      label="Save as Draft"
                      @click="saveDraft"
                      :loading="saving"
                      class="q-mr-sm"
                    />
                    <q-btn
                      color="primary"
                      icon="check_circle"
                      label="Save & Finalize"
                      @click="saveAndFinalize"
                      :loading="saving"
                    />
                  </div>
                </div>
                
                <div class="stepper-actions q-mt-lg">
                  <q-btn
                    flat
                    color="primary"
                    label="Back"
                    @click="previousStep"
                  />
                  <q-btn
                    color="positive"
                    icon="save"
                    label="Save Invoice"
                    @click="finalSave"
                    :loading="saving"
                    class="q-ml-sm"
                  />
                </div>
              </q-step>
            </q-stepper>
          </div>
  
          <!-- Right Panel - Live Preview -->
          <div class="col-5 bg-grey-1 q-pa-lg">
            <div class="preview-panel bg-white shadow-2 rounded-borders overflow-hidden">
              <div class="preview-header q-pa-md bg-primary text-white">
                <div class="flex items-center justify-between">
                  <div class="text-subtitle1">Live Preview</div>
                  <div class="flex q-gutter-xs">
                    <q-btn
                      icon="fullscreen"
                      flat
                      round
                      size="sm"
                      @click="showFullPreview"
                    />
                    <q-btn
                      icon="download"
                      flat
                      round
                      size="sm"
                      @click="downloadPreview"
                      :disable="!canPreview"
                    />
                  </div>
                </div>
              </div>
              
              <div class="preview-content" style="height: calc(100vh - 250px);">
                <invoice-preview
                  v-if="currentInvoice && selectedTemplate"
                  :invoice="currentInvoice"
                  :template="selectedTemplate"
                  @edit="goToStep(1)"
                  @download="onDownload"
                />
                <div v-else class="preview-placeholder">
                  <div class="text-center q-pa-xl">
                    <q-icon name="preview" size="4rem" color="grey-4" />
                    <p class="text-grey-6 q-mt-md">
                      Complete the form and select a template to see the preview
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  
      <!-- Full Preview Dialog -->
      <q-dialog v-model="showPreview" maximized>
        <q-card>
          <q-card-section class="row items-center q-pb-none">
            <div class="text-h6">Invoice Preview</div>
            <q-space />
            <q-btn icon="close" flat round dense v-close-popup />
          </q-card-section>
  
          <q-card-section style="height: calc(100vh - 80px);">
            <invoice-preview
              v-if="currentInvoice && selectedTemplate"
              :invoice="currentInvoice"
              :template="selectedTemplate"
              @edit="showPreview = false"
              @download="onDownload"
            />
          </q-card-section>
        </q-card>
      </q-dialog>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, onMounted, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useInvoiceStore } from '../stores/invoice';
  import { useTemplateStore } from '../stores/template';
  import { useInvoice } from '../composables/useInvoice';
  import { usePdfGenerator } from '../composables/usePdfGenerator';
  import InvoiceForm from './InvoiceForm.vue';
  import TemplateSelector from './TemplateSelector.vue';
  import InvoicePreview from './InvoicePreview.vue';
  import { Invoice, InvoiceStatus, InvoiceType } from '../types/invoice';
  import type { InvoiceTemplate } from '../types/template';
  
  const route = useRoute();
  const router = useRouter();
  const invoiceStore = useInvoiceStore();
  const templateStore = useTemplateStore();
  const { saveInvoice, loadInvoice, loading: saving } = useInvoice();
  const { generatePdf } = usePdfGenerator();
  
  // State
  const currentStep = ref(1);
  const showPreview = ref(false);
  const invoiceStatus = ref<InvoiceStatus>(InvoiceStatus.DRAFT);
  
  // Computed
  const isEditing = computed(() => !!route.params.id);
  const currentInvoice = computed(() => invoiceStore.currentInvoice);
  const selectedTemplate = computed(() => templateStore.selectedTemplate);
  
  const step1Complete = computed(() => {
    if (!currentInvoice.value) return false;
    return !!(
      currentInvoice.value.companyName &&
      currentInvoice.value.customerName &&
      currentInvoice.value.items.length > 0
    );
  });
  
  const step2Complete = computed(() => !!selectedTemplate.value);
  const step3Complete = computed(() => step1Complete.value && step2Complete.value);
  
  const canPreview = computed(() => 
    currentInvoice.value && selectedTemplate.value && step1Complete.value
  );
  
  const statusOptions = [
    { label: 'Draft', value: 'draft', icon: 'drafts' },
    { label: 'Ready to Send', value: 'sent', icon: 'send' },
    { label: 'Paid', value: 'paid', icon: 'check_circle' }
  ];
  
  // Methods
  const nextStep = () => {
    if (currentStep.value < 3) {
      currentStep.value++;
    }
  };
  
  const previousStep = () => {
    if (currentStep.value > 1) {
      currentStep.value--;
    }
  };
  
  const goToStep = (step: number) => {
    currentStep.value = step;
  };
  
  const onFormSubmit = (invoice: Invoice) => {
    invoiceStore.setCurrentInvoice(invoice);
    nextStep();
  };
  
  const onSaveDraft = async (invoice: Invoice) => {
    invoice.status = InvoiceStatus.DRAFT;
    const saved = await saveInvoice(invoice);
    if (saved) {
      invoiceStore.setCurrentInvoice(saved);
      // Show success notification
      showSuccessMessage('Draft saved successfully');
    }
  };
  
  const onCancel = () => {
    router.push('/invoices');
  };
  
  const onTemplateSelected = (template: InvoiceTemplate) => {
    templateStore.setSelectedTemplate(template);
  };
  
  const saveDraft = async () => {
    if (!currentInvoice.value) return;
    
    currentInvoice.value.status = InvoiceStatus.DRAFT;
    const saved = await saveInvoice(currentInvoice.value);
    if (saved) {
      invoiceStore.setCurrentInvoice(saved);
      showSuccessMessage('Draft saved successfully');
    }
  };
  
  const saveAndFinalize = async () => {
    if (!currentInvoice.value) return;
    
    currentInvoice.value.status = invoiceStatus.value || 'sent';
    const saved = await saveInvoice(currentInvoice.value);
    if (saved) {
      invoiceStore.setCurrentInvoice(saved);
      showSuccessMessage('Invoice saved and finalized');
      router.push(`/invoices/${saved.id}`);
    }
  };
  
  const finalSave = async () => {
    if (!currentInvoice.value) return;
    
    currentInvoice.value.status = invoiceStatus.value;
    const saved = await saveInvoice(currentInvoice.value);
    if (saved) {
      invoiceStore.setCurrentInvoice(saved);
      showSuccessMessage('Invoice saved successfully');
      router.push('/invoices');
    }
  };
  
  const showFullPreview = () => {
    showPreview.value = true;
  };
  
  const downloadPreview = async () => {
    if (!currentInvoice.value || !selectedTemplate.value) return;
    
    await generatePdf(currentInvoice.value, selectedTemplate.value, true);
  };
  
  const onDownload = () => {
    downloadPreview();
  };
  
  const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };
  
  const showSuccessMessage = (message: string) => {
    // Implement notification system (could use Quasar Notify)
    console.log(message);
  };
  
  // Initialize
  onMounted(async () => {
    if (isEditing.value && route.params.id) {
      await loadInvoice(route.params.id as string);
      if (currentInvoice.value?.templateId) {
        // Load the associated template
        const template = templateStore.templates.find(t => t.id === currentInvoice.value?.templateId);
        if (template) {
          templateStore.setSelectedTemplate(template);
        }
      }
    } else {
      // Create new invoice
      const newInvoice = invoiceStore.createNewInvoice('product_selling' as InvoiceType);
      invoiceStore.setCurrentInvoice(newInvoice);
    }
  });
  
  // Watch for template changes to update current invoice
  watch(selectedTemplate, (newTemplate) => {
    if (newTemplate && currentInvoice.value) {
      currentInvoice.value.templateId = newTemplate.id;
    }
  });
  
  // Watch for invoice status changes
  watch(invoiceStatus, (newStatus) => {
    if (currentInvoice.value) {
      currentInvoice.value.status = newStatus;
    }
  });
  </script>
  
  <style scoped>
  .invoice-editor {
    height: 100vh;
    display: flex;
    flex-direction: column;
  }
  
  .editor-header {
    flex-shrink: 0;
    border-bottom: 1px solid #e0e0e0;
  }
  
  .editor-content {
    flex: 1;
    overflow: hidden;
  }
  
  .stepper-actions {
    display: flex;
    justify-content: flex-end;
    padding-top: 20px;
    border-top: 1px solid #e0e0e0;
  }
  
  .preview-panel {
    height: 100%;
  }
  
  .preview-placeholder {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fafafa;
  }
  
  .invoice-summary {
    border: 1px solid #e0e0e0;
  }
  
  .final-actions {
    display: flex;
    gap: 12px;
    margin-top: 20px;
  }
  
  .preview-section {
    max-width: 800px;
  }
  
  /* Responsive adjustments */
  @media (max-width: 1024px) {
    .editor-content .row.no-wrap {
      flex-direction: column;
    }
    
    .col-7,
    .col-5 {
      width: 100% !important;
      max-width: 100% !important;
    }
    
    .preview-panel {
      margin-top: 20px;
    }
  }
  </style>
  