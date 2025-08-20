<template>
  <div class="invoice-preview">
    <component :is="templateComponent" :invoice="invoice" :preview-mode="previewMode" />
  </div>
</template>

<script setup lang="ts">
import { Invoice } from 'src/types/invoice';
import { computed } from 'vue';
import ClassicTemplate from './templates/ClassicTemplate.vue';
import CreativeTemplate from './templates/CreativeTemplate.vue';
import MinimalTemplate from './templates/MinimalTemplate.vue';
import ModernTemplate from './templates/ModernTemplate.vue';

interface Props {
  invoice: Invoice;
  previewMode?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  previewMode: false,
});

const templateComponents = {
  modern: ModernTemplate,
  classic: ClassicTemplate,
  minimal: MinimalTemplate,
  creative: CreativeTemplate,
};

const templateComponent = computed(() => {
  return (
    templateComponents[props.invoice.templateId as keyof typeof templateComponents] ||
    ModernTemplate
  );
});
</script>
