<template>
    <div class="custom-form-renderer">
      <q-form @submit="onSubmit" @reset="onReset">
        <div v-if="form.name" class="text-h6 q-mb-md">{{ form.name }}</div>
        <div v-if="form.description" class="text-body2 text-grey-7 q-mb-lg">{{ form.description }}</div>
  
        <div class="row q-gutter-md">
          <div 
            v-for="field in form.form_fields" 
            :key="field.id" 
            :class="getFieldClass(field)"
          >
            <DynamicFieldRenderer
              :field="field"
              :model-value="formData[field.key]"
              @update:model-value="updateFieldValue(field.key, $event)"
              :readonly="previewMode"
            />
          </div>
        </div>
  
        <div v-if="!previewMode" class="q-mt-lg">
          <q-btn 
            type="submit" 
            color="primary" 
            label="Submit"
            :loading="submitting"
          />
          <q-btn 
            type="reset" 
            flat
            label="Reset"
            class="q-ml-sm"
          />
        </div>
      </q-form>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, watch } from 'vue'
  import { CustomForm } from 'src/types/custom-form'
  import DynamicFieldRenderer from './DynamicFieldRenderer.vue'
  
  interface Props {
    form: CustomForm
    data?: Record<string, any>
    previewMode?: boolean
  }
  
  interface Emits {
    (e: 'submit', data: Record<string, any>): void
    (e: 'change', data: Record<string, any>): void
  }
  
  const props = withDefaults(defineProps<Props>(), {
    data: () => ({}),
    previewMode: false
  })
  
  const emit = defineEmits<Emits>()
  
  const formData = ref<Record<string, any>>({})
  const submitting = ref(false)
  
  const getFieldClass = (field: any) => {
    switch (field.width) {
      case 'half': return 'col-12 col-sm-6'
      case 'third': return 'col-12 col-sm-4'
      default: return 'col-12'
    }
  }
  
  const updateFieldValue = (key: string, value: any) => {
    formData.value[key] = value
    emit('change', { ...formData.value })
  }
  
  const onSubmit = () => {
    if (props.previewMode) return
    submitting.value = true
    emit('submit', { ...formData.value })
    submitting.value = false
  }
  
  const onReset = () => {
    initializeForm()
  }
  
  const initializeForm = () => {
    const initialData: Record<string, any> = { ...props.data }
    
    props.form.form_fields.forEach(field => {
      if (!(field.key in initialData)) {
        initialData[field.key] = field.defaultValue || 
          (field.type === 'checkbox' ? [] : 
           field.type === 'number' ? null : '')
      }
    })
    
    formData.value = initialData
  }
  
  watch(() => props.data, initializeForm, { immediate: true })
  watch(() => props.form, initializeForm)
  </script>
  