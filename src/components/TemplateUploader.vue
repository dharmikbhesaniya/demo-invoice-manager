<template>
    <q-dialog v-model="dialogModel" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">Upload Invoice Template</div>
        </q-card-section>
        
        <q-card-section>
          <q-input
            v-model="templateName"
            label="Template Name"
            outlined
            dense
            class="q-mb-md"
            :rules="[val => !!val || 'Template name is required']"
          />
          
          <q-file
            v-model="selectedFile"
            label="Select Template File"
            outlined
            accept=".html,.vue"
            max-file-size="5242880"
            @rejected="onRejected"
          >
            <template #prepend>
              <q-icon name="attach_file" />
            </template>
          </q-file>
          
          <div class="text-caption text-grey-6 q-mt-sm">
            Supported formats: HTML, Vue files (Max 5MB)
          </div>
          
          <!-- Upload Progress -->
          <div v-if="uploading" class="q-mt-md">
            <div class="text-caption q-mb-xs">Uploading...</div>
            <q-linear-progress
              :value="uploadProgress / 100"
              color="primary"
              class="q-mt-sm"
            />
          </div>
          
          <!-- Template Preview (if available) -->
          <div v-if="previewContent" class="q-mt-md">
            <div class="text-subtitle2 q-mb-sm">Preview:</div>
            <div
              class="template-preview q-pa-md"
              v-html="previewContent"
            />
          </div>
        </q-card-section>
        
        <q-card-actions align="right">
          <q-btn
            flat
            label="Cancel"
            @click="closeDialog"
            :disable="uploading"
          />
          <q-btn
            color="primary"
            label="Upload"
            @click="uploadTemplate"
            :loading="uploading"
            :disable="!canUpload"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, watch } from 'vue'
  import { useQuasar } from 'quasar'
  import { useTemplateUpload } from 'src/composables/useTemplateUpload'
  
  interface Props {
    modelValue: boolean
  }
  
  interface Emits {
    (e: 'update:modelValue', value: boolean): void
    (e: 'uploaded'): void
  }
  
  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()
  
  const $q = useQuasar()
  const { uploading, uploadProgress, uploadTemplate: uploadTemplateComposable } = useTemplateUpload()
  
  const templateName = ref('')
  const selectedFile = ref<File | null>(null)
  const previewContent = ref('')
  
  const dialogModel = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })
  
  const canUpload = computed(() => {
    return templateName.value.trim() && selectedFile.value && !uploading.value
  })
  
  const uploadTemplate = async () => {
    if (!canUpload.value) return
  
    try {
      await uploadTemplateComposable(selectedFile.value!, templateName.value)
      emit('uploaded')
      closeDialog()
      $q.notify({
        type: 'positive',
        message: 'Template uploaded successfully!'
      })
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: error instanceof Error ? error.message : 'Upload failed'
      })
    }
  }
  
  const closeDialog = () => {
    templateName.value = ''
    selectedFile.value = null
    previewContent.value = ''
    emit('update:modelValue', false)
  }
  
  const onRejected = (rejectedEntries: any[]) => {
    const rejection = rejectedEntries[0]
    if (rejection.failedPropValidation === 'max-file-size') {
      $q.notify({
        type: 'negative',
        message: 'File size exceeds 5MB limit'
      })
    } else {
      $q.notify({
        type: 'negative',
        message: 'Invalid file type. Only HTML and Vue files are allowed.'
      })
    }
  }
  
  // Generate preview when file is selected
  watch(selectedFile, async (newFile) => {
    if (newFile && (newFile.type === 'text/html' || newFile.name.endsWith('.html'))) {
      try {
        const content = await newFile.text()
        previewContent.value = content.substring(0, 500) + (content.length > 500 ? '...' : '')
      } catch (error) {
        console.error('Error reading file:', error)
      }
    } else {
      previewContent.value = ''
    }
  })
  </script>
  
  <style scoped>
  .template-preview {
    background-color: #f5f5f5;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    max-height: 200px;
    overflow: auto;
    font-family: monospace;
    font-size: 12px;
  }
  </style>
  