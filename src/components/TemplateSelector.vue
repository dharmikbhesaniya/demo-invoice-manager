<template>
    <div class="template-selector">
      <div class="template-header q-mb-lg">
        <div class="flex items-center justify-between">
          <div>
            <h6 class="text-h6 q-ma-none">Select Invoice Template</h6>
            <p class="text-caption text-grey-6 q-mt-xs">Choose from default templates or upload your own</p>
          </div>
          <q-btn
            color="primary"
            icon="upload"
            label="Upload Template"
            @click="showUploadDialog = true"
          />
        </div>
        
        <!-- Template Categories -->
        <q-tabs
          v-model="activeTab"
          class="text-grey-6 q-mt-md"
          active-color="primary"
          indicator-color="primary"
          align="left"
        >
          <q-tab name="default" label="Default Templates" />
          <q-tab name="custom" label="My Templates" />
        </q-tabs>
      </div>
  
      <!-- Template Grid -->
      <q-tab-panels v-model="activeTab" animated>
        <!-- Default Templates -->
        <q-tab-panel name="default" class="q-px-none">
          <div class="template-grid">
            <div
              v-for="template in defaultTemplates"
              :key="template.id"
              class="template-card"
              :class="{ 'selected': isSelected(template.id) }"
              @click="selectTemplate(template)"
            >
              <div class="template-preview">
                <div class="template-thumbnail">
                  <img 
                    v-if="template.thumbnailUrl" 
                    :src="template.thumbnailUrl" 
                    :alt="template.name"
                    @error="onImageError"
                  />
                  <div v-else class="placeholder-thumbnail">
                    <q-icon name="description" size="3rem" color="grey-4" />
                  </div>
                </div>
                <div class="template-overlay">
                  <q-btn
                    icon="visibility"
                    round
                    color="primary"
                    @click.stop="previewTemplate(template)"
                  />
                </div>
              </div>
              
              <div class="template-info q-pa-md">
                <h6 class="template-name">{{ template.name }}</h6>
                <p class="template-description text-caption text-grey-6">
                  {{ template.description || 'Professional invoice template' }}
                </p>
                
                <div class="template-actions q-mt-sm">
                  <q-chip
                    v-if="template.isDefault"
                    icon="star"
                    color="orange"
                    text-color="white"
                    size="sm"
                  >
                    Default
                  </q-chip>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="defaultTemplates.length === 0" class="empty-state">
            <q-icon name="description" size="4rem" color="grey-5" />
            <p class="text-grey-6 q-mt-md">No default templates available</p>
          </div>
        </q-tab-panel>
  
        <!-- Custom Templates -->
        <q-tab-panel name="custom" class="q-px-none">
          <div class="template-grid">
            <div
              v-for="template in customTemplates"
              :key="template.id"
              class="template-card"
              :class="{ 'selected': isSelected(template.id) }"
              @click="selectTemplate(template)"
            >
              <div class="template-preview">
                <div class="template-thumbnail">
                  <img 
                    v-if="template.thumbnailUrl" 
                    :src="template.thumbnailUrl" 
                    :alt="template.name"
                    @error="onImageError"
                  />
                  <div v-else class="placeholder-thumbnail">
                    <q-icon name="description" size="3rem" color="grey-4" />
                  </div>
                </div>
                <div class="template-overlay">
                  <div class="flex q-gutter-xs">
                    <q-btn
                      icon="visibility"
                      round
                      color="primary"
                      size="sm"
                      @click.stop="previewTemplate(template)"
                    />
                    <q-btn
                      icon="edit"
                      round
                      color="secondary"
                      size="sm"
                      @click.stop="editTemplate(template)"
                    />
                    <q-btn
                      icon="delete"
                      round
                      color="negative"
                      size="sm"
                      @click.stop="confirmDeleteTemplate(template)"
                    />
                  </div>
                </div>
              </div>
              
              <div class="template-info q-pa-md">
                <h6 class="template-name">{{ template.name }}</h6>
                <p class="template-description text-caption text-grey-6">
                  {{ template.description || 'Custom template' }}
                </p>
                
                <div class="template-meta text-caption text-grey-5 q-mt-sm">
                  <span>Uploaded {{ formatDate(template.createdAt) }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="customTemplates.length === 0" class="empty-state">
            <q-icon name="cloud_upload" size="4rem" color="grey-5" />
            <p class="text-grey-6 q-mt-md">No custom templates uploaded</p>
            <q-btn
              color="primary"
              icon="upload"
              label="Upload Your First Template"
              @click="showUploadDialog = true"
              class="q-mt-md"
            />
          </div>
        </q-tab-panel>
      </q-tab-panels>
  
      <!-- Template Upload Dialog -->
      <template-uploader
        v-model="showUploadDialog"
        @uploaded="onTemplateUploaded"
      />
  
      <!-- Template Preview Dialog -->
      <q-dialog v-model="showPreviewDialog" maximized>
        <q-card>
          <q-card-section class="row items-center q-pb-none">
            <div class="text-h6">{{ previewingTemplate?.name }} - Preview</div>
            <q-space />
            <q-btn icon="close" flat round dense v-close-popup />
          </q-card-section>
  
          <q-card-section class="q-pt-none" style="height: calc(100vh - 100px);">
            <div 
              v-if="previewingTemplate" 
              v-html="renderPreview(previewingTemplate)"
              class="template-preview-content"
            ></div>
          </q-card-section>
        </q-card>
      </q-dialog>
  
      <!-- Delete Confirmation Dialog -->
      <q-dialog v-model="showDeleteDialog" persistent>
        <q-card>
          <q-card-section class="row items-center">
            <q-avatar icon="delete" color="negative" text-color="white" />
            <span class="q-ml-sm">Are you sure you want to delete this template?</span>
          </q-card-section>
  
          <q-card-actions align="right">
            <q-btn flat label="Cancel" color="primary" v-close-popup />
            <q-btn 
              flat 
              label="Delete" 
              color="negative" 
              @click="deleteTemplate"
              :loading="deleting"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, onMounted } from 'vue';
  import { useTemplateStore } from '../stores/template';
  import { useTemplateUpload } from '../composables/useTemplateUpload';
  import TemplateUploader from './TemplateUploader.vue';
  import type { InvoiceTemplate } from '../types/template';
  
  interface Emits {
    (e: 'template-selected', template: InvoiceTemplate): void;
  }
  
  const emit = defineEmits<Emits>();
  const templateStore = useTemplateStore();
  const { loadTemplates, deleteTemplate: deleteTemplateApi, loading: deleting } = useTemplateUpload();
  
  // State
  const activeTab = ref('default');
  const showUploadDialog = ref(false);
  const showPreviewDialog = ref(false);
  const showDeleteDialog = ref(false);
  const previewingTemplate = ref<InvoiceTemplate | null>(null);
  const templateToDelete = ref<InvoiceTemplate | null>(null);
  
  // Computed
  const defaultTemplates = computed(() => templateStore.getDefaultTemplates());
  const customTemplates = computed(() => templateStore.getCustomTemplates());
  const selectedTemplate = computed(() => templateStore.selectedTemplate);
  
  // Methods
  const isSelected = (templateId: string): boolean => {
    return selectedTemplate.value?.id === templateId;
  };
  
  const selectTemplate = (template: InvoiceTemplate) => {
    templateStore.setSelectedTemplate(template);
    emit('template-selected', template);
  };
  
  const previewTemplate = (template: InvoiceTemplate) => {
    previewingTemplate.value = template;
    showPreviewDialog.value = true;
  };
  
  const editTemplate = (template: InvoiceTemplate) => {
    // Implement template editing functionality
    console.log('Edit template:', template);
  };
  
  const confirmDeleteTemplate = (template: InvoiceTemplate) => {
    templateToDelete.value = template;
    showDeleteDialog.value = true;
  };
  
  const deleteTemplate = async () => {
    if (!templateToDelete.value) return;
    
    const success = await deleteTemplateApi(templateToDelete.value.id);
    if (success) {
      showDeleteDialog.value = false;
      templateToDelete.value = null;
    }
  };
  
  const onTemplateUploaded = (template: InvoiceTemplate) => {
    showUploadDialog.value = false;
    activeTab.value = 'custom';
    selectTemplate(template);
  };
  
  const onImageError = (event: Event) => {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  };
  
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  const renderPreview = (template: InvoiceTemplate): string => {
    // Render template with sample data for preview
    const sampleData = {
      '{{companyName}}': 'Sample Company Inc.',
      '{{invoiceNumber}}': 'INV-2024-0001',
      '{{invoiceDate}}': new Date().toLocaleDateString(),
      '{{customerName}}': 'John Doe',
      '{{customerAddress}}': '123 Main Street, City, State 12345',
      '{{customerEmail}}': 'john.doe@example.com',
      '{{subtotal}}': '$1,000.00',
      '{{taxRate}}': '10%',
      '{{taxAmount}}': '$100.00',
      '{{totalAmount}}': '$1,100.00',
      '{{currency}}': 'USD'
    };
  
    let rendered = template.htmlContent;
    
    // Replace variables
    Object.entries(sampleData).forEach(([key, value]) => {
      rendered = rendered.replace(new RegExp(key, 'g'), value);
    });
  
    // Handle items
    const itemsHtml = `
      <tr>
        <td>1</td>
        <td>Sample Product</td>
        <td>2</td>
        <td>$250.00</td>
        <td>$500.00</td>
      </tr>
      <tr>
        <td>2</td>
        <td>Another Product</td>
        <td>1</td>
        <td>$500.00</td>
        <td>$500.00</td>
      </tr>
    `;
    
    rendered = rendered.replace(/{{#items}}[\s\S]*?{{\/items}}/g, itemsHtml);
    
    return rendered;
  };
  
  // Initialize
  onMounted(() => {
    loadTemplates();
  });
  </script>
  
  <style scoped>
  .template-selector {
    max-width: 1200px;
  }
  
  .template-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    margin-top: 20px;
  }
  
  .template-card {
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s ease;
    background: white;
  }
  
  .template-card:hover {
    border-color: #1976d2;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
  
  .template-card.selected {
    border-color: #1976d2;
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
  }
  
  .template-preview {
    position: relative;
    height: 200px;
    background: #f5f5f5;
    overflow: hidden;
  }
  
  .template-thumbnail {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .template-thumbnail img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .placeholder-thumbnail {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fafafa;
  }
  
  .template-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  .template-card:hover .template-overlay {
    opacity: 1;
  }
  
  .template-info {
    border-top: 1px solid #e0e0e0;
  }
  
  .template-name {
    font-size: 1rem;
    font-weight: 500;
    margin: 0 0 8px 0;
    color: #2c3e50;
  }
  
  .template-description {
    margin: 0;
    line-height: 1.4;
  }
  
  .empty-state {
    text-align: center;
    padding: 60px 20px;
    color: #999;
  }
  
  .template-preview-content {
    height: 100%;
    overflow: auto;
    background: white;
    padding: 20px;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
  }
  
  /* Preview content styles */
  :deep(.template-preview-content) {
    font-family: 'Roboto', sans-serif;
    line-height: 1.6;
    color: #333;
  }
  
  :deep(.template-preview-content) h1,
  :deep(.template-preview-content) h2,
  :deep(.template-preview-content) h3 {
    color: #2c3e50;
    margin-bottom: 16px;
  }
  
  :deep(.template-preview-content) table {
    width: 100%;
    border-collapse: collapse;
    margin: 20px 0;
  }
  
  :deep(.template-preview-content) th,
  :deep(.template-preview-content) td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #ddd;
  }
  
  :deep(.template-preview-content) th {
    background-color: #3498db;
    color: white;
  }
  </style>