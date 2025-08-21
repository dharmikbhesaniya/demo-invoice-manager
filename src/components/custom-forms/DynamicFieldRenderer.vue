<template>
  <div class="dynamic-field">
    <!-- Text Input -->
    <q-input
      v-if="field.type === 'text'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :label="field.label"
      :placeholder="field.placeholder"
      :required="field.required"
      :readonly="readonly"
      outlined
      dense
    />

    <!-- Number Input -->
    <q-input
      v-else-if="field.type === 'number'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :label="field.label"
      :placeholder="field.placeholder"
      :required="field.required"
      :readonly="readonly"
      type="number"
      outlined
      dense
    />

    <!-- Email Input -->
    <q-input
      v-else-if="field.type === 'email'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :label="field.label"
      :placeholder="field.placeholder"
      :required="field.required"
      :readonly="readonly"
      type="email"
      outlined
      dense
    />

    <!-- Phone Input -->
    <q-input
      v-else-if="field.type === 'phone'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :label="field.label"
      :placeholder="field.placeholder"
      :required="field.required"
      :readonly="readonly"
      type="tel"
      outlined
      dense
    />

    <!-- Date Input -->
    <q-input
      v-else-if="field.type === 'date'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :label="field.label"
      :required="field.required"
      :readonly="readonly"
      type="date"
      outlined
      dense
    />

    <!-- Textarea -->
    <q-input
      v-else-if="field.type === 'textarea'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :label="field.label"
      :placeholder="field.placeholder"
      :required="field.required"
      :readonly="readonly"
      type="textarea"
      rows="3"
      outlined
      dense
    />

    <!-- Select -->
    <q-select
      v-else-if="field.type === 'select'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :options="field.options || []"
      :label="field.label"
      :required="field.required"
      :readonly="readonly"
      option-label="label"
      option-value="value"
      emit-value
      map-options
      outlined
      dense
    />

    <!-- Radio -->
    <q-option-group
      v-else-if="field.type === 'radio'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :options="field.options || []"
      :label="field.label"
      :disable="readonly"
      type="radio"
    >
      <template #label>
        <div class="text-subtitle2 q-mb-sm">{{ field.label }}</div>
      </template>
    </q-option-group>

    <!-- Checkbox -->
    <q-option-group
      v-else-if="field.type === 'checkbox'"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      :options="field.options || []"
      :label="field.label"
      :disable="readonly"
      type="checkbox"
    >
      <template #label>
        <div class="text-subtitle2 q-mb-sm">{{ field.label }}</div>
      </template>
    </q-option-group>
  </div>
</template>

<script setup lang="ts">
import { CustomFormField } from "src/types/custom-form";

interface Props {
  field: CustomFormField;
  modelValue: any;
  readonly?: boolean;
}

interface Emits {
  (e: "update:modelValue", value: any): void;
}

defineProps<Props>();
defineEmits<Emits>();
</script>
