<template>
    <q-card flat bordered class="field-builder">
      <q-card-section>
        <div class="row q-gutter-md items-center">
          <!-- Drag Handle -->
          <div class="col-auto">
            <q-icon 
              name="drag_indicator" 
              class="drag-handle cursor-pointer text-grey-6" 
              size="md"
            />
          </div>
  
          <!-- Field Label -->
          <div class="col-12 col-sm-3">
            <q-input
              v-model="localField.label"
              label="Field Label"
              outlined
              dense
              @update:model-value="emitUpdate"
            />
          </div>
  
          <!-- Field Key -->
          <div class="col-12 col-sm-3">
            <q-input
              v-model="localField.key"
              label="Field Key"
              outlined
              dense
              :rules="keyValidationRules"
              @update:model-value="emitUpdate"
            >
              <template #append>
                <q-btn
                  flat
                  round
                  icon="auto_fix_high"
                  size="sm"
                  @click="generateKey"
                  color="primary"
                />
              </template>
            </q-input>
          </div>
  
          <!-- Field Type -->
          <div class="col-12 col-sm-2">
            <q-select
              v-model="localField.type"
              :options="fieldTypes"
              label="Type"
              outlined
              dense
              emit-value
              map-options
              @update:model-value="onTypeChange"
            />
          </div>
  
          <!-- Width -->
          <div class="col-12 col-sm-2">
            <q-select
              v-model="localField.width"
              :options="widthOptions"
              label="Width"
              outlined
              dense
              emit-value
              map-options
              @update:model-value="emitUpdate"
            />
          </div>
  
          <!-- Required -->
          <div class="col-auto">
            <q-checkbox
              v-model="localField.required"
              label="Required"
              @update:model-value="emitUpdate"
            />
          </div>
  
          <!-- Delete -->
          <div class="col-auto">
            <q-btn
              flat
              round
              icon="delete"
              size="sm"
              color="negative"
              @click="$emit('delete')"
            />
          </div>
        </div>
  
        <!-- Additional Properties -->
        <div class="row q-gutter-md q-mt-sm">
          <div class="col-12 col-sm-6">
            <q-input
              v-model="localField.placeholder"
              label="Placeholder"
              outlined
              dense
              @update:model-value="emitUpdate"
            />
          </div>
  
          <div class="col-12 col-sm-6">
            <q-input
              v-model="localField.defaultValue"
              label="Default Value"
              outlined
              dense
              @update:model-value="emitUpdate"
            />
          </div>
  
          <!-- Options for select/radio/checkbox -->
          <div v-if="hasOptions" class="col-12">
            <div class="text-subtitle2 q-mb-sm">Options:</div>
            <div v-for="(option, index) in localField.options" :key="index" class="row q-gutter-sm q-mb-sm">
              <div class="col">
                <q-input
                  v-model="option.label"
                  label="Label"
                  outlined
                  dense
                  @update:model-value="emitUpdate"
                />
              </div>
              <div class="col">
                <q-input
                  v-model="option.value"
                  label="Value"
                  outlined
                  dense
                  @update:model-value="emitUpdate"
                />
              </div>
              <div class="col-auto">
                <q-btn
                  flat
                  round
                  icon="delete"
                  size="sm"
                  color="negative"
                  @click="removeOption(index)"
                />
              </div>
            </div>
            <q-btn
              flat
              icon="add"
              label="Add Option"
              size="sm"
              color="primary"
              @click="addOption"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, watch } from 'vue'
  import { CustomFormField } from 'src/types/custom-form'
  
  interface Props {
    field: CustomFormField
    index: number
    existingKeys: string[]
  }
  
  interface Emits {
    (e: 'update', field: CustomFormField): void
    (e: 'delete'): void
  }
  
  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()
  
  const localField = ref<CustomFormField>({ ...props.field })
  
  const fieldTypes = [
    { label: 'Text', value: 'text' },
    { label: 'Number', value: 'number' },
    { label: 'Email', value: 'email' },
    { label: 'Phone', value: 'phone' },
    { label: 'Date', value: 'date' },
    { label: 'Textarea', value: 'textarea' },
    { label: 'Select', value: 'select' },
    { label: 'Radio', value: 'radio' },
    { label: 'Checkbox', value: 'checkbox' }
  ]
  
  const widthOptions = [
    { label: 'Full', value: 'full' },
    { label: 'Half', value: 'half' },
    { label: 'Third', value: 'third' }
  ]
  
  const hasOptions = computed(() => 
    ['select', 'radio', 'checkbox'].includes(localField.value.type)
  )
  
  const keyValidationRules = computed(() => [
    (val: string) => !!val || 'Key is required',
    (val: string) => /^[a-zA-Z][a-zA-Z0-9_]*$/.test(val) || 'Invalid key format',
    (val: string) => !props.existingKeys.filter((k, i) => i !== props.index).includes(val) || 'Key already exists'
  ])
  
  const generateKey = () => {
    localField.value.key = localField.value.label
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '_')
    emitUpdate()
  }
  
  const onTypeChange = () => {
    if (hasOptions.value && !localField.value.options) {
      localField.value.options = [{ label: 'Option 1', value: 'option1' }]
    } else if (!hasOptions.value) {
      delete localField.value.options
    }
    emitUpdate()
  }
  
  const addOption = () => {
    if (!localField.value.options) localField.value.options = []
    const index = localField.value.options.length + 1
    localField.value.options.push({
      label: `Option ${index}`,
      value: `option${index}`
    })
    emitUpdate()
  }
  
  const removeOption = (index: number) => {
    localField.value.options?.splice(index, 1)
    emitUpdate()
  }
  
  const emitUpdate = () => {
    emit('update', { ...localField.value })
  }
  </script>
  
  <style scoped>
  .field-builder {
    border: 2px solid transparent;
    transition: all 0.3s ease;
  }
  
  .field-builder:hover {
    border-color: #1976d2;
  }
  
  .drag-handle {
    cursor: grab;
  }
  </style>
  