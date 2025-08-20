<template>
    <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
      <q-card style="min-width: 500px; max-width: 700px;">
        <q-card-section>
          <div class="text-h6">Upload Custom Template</div>
          <!-- <p class="text-body2 text-grey-6 q-mt-sm">
            Upload your custom HTML invoice template. Make sure to include template variables like {{companyName}}, {{invoiceNumber}}, etc.
          </p> -->
        </q-card-section>
  
        <q-card-section>
          <q-form @submit="onSubmit" class="q-gutter-md">
            <!-- Template Name -->
            <q-input
              v-model="templateName"
              label="Template Name *"
              outlined
              :rules="[val => !!val || 'Template name is required']"
            />
  
            <!-- Template Description -->
            <q-input
              v-model="templateDescription"
              label="Description"
              outlined
              type="textarea"
              rows="3"
            />
  
            <!-- File Upload -->
            <div>
              <q-file
                v-model="templateFile"
                label="Select HTML Template File *"
                outlined
                accept=".html,.htm"
                :rules="[val => !!val || 'Please select a template file']"
                @update:model-value="onFileSelected"
              >
                <template #prepend>
                  <q-icon name="attach_file" />
                </template>
              </q-file>
              <div class="text-caption text-grey-6 q-mt-xs">
                Accepted formats: .html, .htm (Max size: 5MB)
              </div>
            </div>
  
            <!-- File Preview -->
            <div v-if="filePreview" class="file-preview">
              <div class="text-subtitle2 q-mb-sm">Template Preview:</div>
              <q-scroll-area style="height: 200px;" class="bg-grey-1 q-pa-md rounded-borders">
                <pre class="text-caption">{{ filePreview }}</pre>
              </q-scroll-area>
            </div>
  
            <!-- Template Variables Info -->
            <!-- <q-expansion-item
              icon="info"
              label="Available Template Variables"
              header-class="text-primary"
            >
              <div class="q-pa-md bg-blue-1 rounded-borders">
                <div class="text-subtitle2 q-mb-sm">Use these variables in your template:</div>
                <div class="template-variables">
                  <div class="row q-gutter-sm">
                    <div class="col-md-5 col-12">
                      <div class="text-caption text-weight-medium">Basic Info:</div>
                      <ul class="text-caption q-ma-none q-pl-md">
                        <li><code>{{companyName}}</code></li>
                        <li><code>{{invoiceNumber}}</code></li>
                        <li><code>{{invoiceDate}}</code></li>
                        <li><code>{{dueDate}}</code></li>
                        <li><code>{{customerName}}</code></li>
                        <li><code>{{customerAddress}}</code></li>
                        <li><code>{{customerEmail}}</code></li>
                        <li><code>{{customerPhone}}</code></li>
                      </ul>
                    </div>
                    <div class="col-md-5 col-12">
                      <div class="text-caption text-weight-medium">Amounts:</div>
                      <ul class="text-caption q-ma-none q-pl-md">
                        <li><code>{{subtotal}}</code></li>
                        <li><code>{{taxRate}}</code></li>
                        <li><code>{{taxAmount}}</code></li>
                        <li><code>{{totalAmount}}</code></li>
                        <li><code>{{currency}}</code></li>
                        <li><code>{{paymentMethod}}</code></li>
                        <li><code>{{additionalNotes}}</code></li>
                        <li><code>{{termsAndConditions}}</code></li>
                      </ul>
                    </div>
                  </div>
                  <div class="q-mt-md">
                    <div class="text-caption text-weight-medium">Items Loop:</div>
                    <pre class="text-caption q-ma-none bg-white q-pa-sm rounded-borders">{{#items}}
    {{index}} - {{name}} x {{quantity}} @ {{price}} = {{total}}
  {{/items}}</pre>
                  </div>
                </div>
              </div>
            </q-expansion-item>
   -->
            <!-- Upload Progress -->
            <div v-if="uploadProgress > 0 && uploadProgress < 100">
              <q-linear-progress
                :value="uploadProgress / 100"
                color="primary"
                size="md"
                class="q-mt-md"
              />
              <div class="text-center text-caption q-mt-xs">
                Uploading... {{ uploadProgress }}%
              </div>
            </div>
  
            <!-- Validation Results -->
            <q-banner v-if="validationError" class="text-white bg-negative rounded-borders">
              <template #avatar>
                <q-icon name="error" />
              </template>
              {{ validationError }}
            </q-banner>
  
            <q-banner v-if="validationSuccess" class="text-white bg-positive rounded-borders">
              <template #avatar>
                <q-icon name="check_circle" />
              </template>
              Template is valid and ready to upload!
            </q-banner>
          </q-form>
        </q-card-section>
  
        <q-card-actions align="right">
          <q-btn 
            flat 
            label="Cancel" 
            color="grey-7" 
            @click="closeDialog"
            :disable="uploading"
          />
          <q-btn 
            flat 
            label="Validate" 
            color="secondary" 
            @click="validateTemplate"
            :disable="!templateFile || uploading"
          />
          <q-btn 
            label="Upload Template" 
            color="primary" 
            @click="onSubmit"
            :loading="uploading"
            :disable="!isValid"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, watch } from 'vue';
  import { useTemplateUpload } from '../composables/useTemplateUpload';
  import type { InvoiceTemplate } from '../types/template';
  
  interface Props {
    modelValue: boolean;
  }
  
  interface Emits {
    (e: 'update:modelValue', value: boolean): void;
    (e: 'uploaded', template: InvoiceTemplate): void;
  }
  
  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();
  
  const { uploadTemplate, loading: uploading, uploadProgress, error } = useTemplateUpload();
  
  // Form state
  const templateName = ref('');
  const templateDescription = ref('');
  const templateFile = ref<File | null>(null);
  const filePreview = ref('');
  const validationError = ref('');
  const validationSuccess = ref(false);
  
  // Computed
  const isValid = computed(() => {
    return templateName.value && templateFile.value && validationSuccess.value;
  });
  
  // Methods
  const onFileSelected = (file: File | null) => {
    if (file) {
      readFilePreview(file);
      validateTemplate();
    } else {
      filePreview.value = '';
      validationError.value = '';
      validationSuccess.value = false;
    }
  };
  
  const readFilePreview = async (file: File) => {
    try {
      const text = await file.text();
      // Show only first 500 characters for preview
      filePreview.value = text.length > 500 ? text.substring(0, 500) + '...' : text;
    } catch (err) {
      console.error('Error reading file:', err);
      filePreview.value = 'Error reading file';
    }
  };
  
  const validateTemplate = async () => {
    validationError.value = '';
    validationSuccess.value = false;
  
    if (!templateFile.value) return;
  
    try {
      const content = await templateFile.value.text();
      
      // Check file size (max 5MB)
      if (templateFile.value.size > 5 * 1024 * 1024) {
        validationError.value = 'File size must be less than 5MB';
        return;
      }
  
      // Validate HTML structure
      if (!content.includes('<html') && !content.includes('<div')) {
        validationError.value = 'Template must be a valid HTML file';
        return;
      }
  
      // Check for required template variables
      const requiredVariables = [
        '{{companyName}}',
        '{{invoiceNumber}}',
        '{{customerName}}',
        '{{totalAmount}}'
      ];
  
      const missingVariables = requiredVariables.filter(variable => 
        !content.includes(variable)
      );
  
      if (missingVariables.length > 0) {
        validationError.value = `Missing required variables: ${missingVariables.join(', ')}`;
        return;
      }
  
      // Check for items loop
      if (!content.includes('{{#items}}') || !content.includes('{{/items}}')) {
        validationError.value = 'Template must include {{#items}} ... {{/items}} loop for invoice items';
        return;
      }
  
      validationSuccess.value = true;
    } catch (err) {
      validationError.value = 'Error validating template file';
    }
  };
  
  const onSubmit = async () => {
    if (!templateFile.value || !templateName.value) return;
  
    const result = await uploadTemplate(
      templateFile.value,
      templateName.value,
      templateDescription.value
    );
  
    if (result) {
      emit('uploaded', result);
      resetForm();
    }
  };
  
  const closeDialog = () => {
    resetForm();
    emit('update:modelValue', false);
  };
  
  const resetForm = () => {
    templateName.value = '';
    templateDescription.value = '';
    templateFile.value = null;
    filePreview.value = '';
    validationError.value = '';
    validationSuccess.value = false;
  };
  
  // Watch for dialog close to reset form
  watch(() => props.modelValue, (newValue) => {
    if (!newValue) {
      resetForm();
    }
  });
  </script>
  
  <style scoped>
  .file-preview {
    border: 1px solid #e0e0e0;
    border-radius: 4px;
  }
  
  .template-variables ul {
    list-style-type: none;
  }
  
  .template-variables code {
    background: rgba(0, 0, 0, 0.05);
    padding: 2px 4px;
    border-radius: 2px;
    font-family: 'Courier New', monospace;
    font-size: 0.85em;
  }
  
  pre {
    font-family: 'Courier New', monospace;
    white-space: pre-wrap;
    word-break: break-word;
    margin: 0;
  }
  </style>