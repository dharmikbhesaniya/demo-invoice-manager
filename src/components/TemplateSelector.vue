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
              :class="{ 'selected': !selectedTemplate }"
              @click="selectDefaultTemplate"
            >
              <q-card-section class="text-center">
                <q-icon name="description" size="48px" color="primary" />
                <div class="text-subtitle2 q-mt-sm">Default Template</div>
                <div class="text-caption text-grey-6">Standard invoice layout</div>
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
              :class="{ 'selected': selectedTemplate?.id === template.id }"
              @click="selectTemplate(template)"
            >
              <q-card-section class="text-center relative-position">
                <q-icon name="article" size="48px" color="secondary" />
                <div class="text-subtitle2 q-mt-sm">{{ template.name }}</div>
                <div class="text-caption text-grey-6">
                  {{ new Date(template.created_at).toLocaleDateString() }}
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
                      <q-item clickable @click="previewTemplate(template)">
                        <q-item-section>
                          <q-item-label>Preview</q-item-label>
                        </q-item-section>
                      </q-item>
                      <q-item clickable @click="downloadTemplate(template)">
                        <q-item-section>
                          <q-item-label>Download</q-item-label>
                        </q-item-section>
                      </q-item>
                      <q-separator />
                      <q-item clickable @click="confirmDeleteTemplate(template)">
                        <q-item-section>
                          <q-item-label class="text-negative">Delete</q-item-label>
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
    </q-card>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useQuasar } from 'quasar'
  import { useTemplateStore } from 'src/stores/template'
  import { InvoiceTemplate } from 'src/types/invoice'
  import TemplateUploader from './TemplateUploader.vue'
  
  const $q = useQuasar()
  const templateStore = useTemplateStore()
  
  const showUploadDialog = ref(false)
  
  const templates = computed(() => templateStore.templates)
  const selectedTemplate = computed(() => templateStore.selectedTemplate)
  
  const selectTemplate = (template: InvoiceTemplate) => {
    templateStore.selectTemplate(template)
    $q.notify({
      type: 'positive',
      message: `Template "${template.name}" selected`
    })
  }
  
  const selectDefaultTemplate = () => {
    // templateStore.selectTemplate(null)
    $q.notify({
      type: 'positive',
      message: 'Default template selected'
    })
  }
  
  const previewTemplate = (template: InvoiceTemplate) => {
    // Implementation for template preview
    console.log('Preview template:', template)
  }
  
  const downloadTemplate = (template: InvoiceTemplate) => {
    // Implementation for template download
    window.open(template.preview_url || template.file_path, '_blank')
  }
  
  const confirmDeleteTemplate = (template: InvoiceTemplate) => {
    $q.dialog({
      title: 'Delete Template',
      message: `Are you sure you want to delete "${template.name}"? This action cannot be undone.`,
      cancel: true,
      persistent: true,
      color: 'negative'
    }).onOk(async () => {
      try {
        await templateStore.deleteTemplate(template.id)
        $q.notify({
          type: 'positive',
          message: 'Template deleted successfully'
        })
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: 'Error deleting template'
        })
      }
    })
  }
  
  const onTemplateUploaded = () => {
    $q.notify({
      type: 'positive',
      message: 'Template uploaded successfully!'
    })
  }
  
  onMounted(() => {
    templateStore.loadTemplates()
  })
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
  </style>
  