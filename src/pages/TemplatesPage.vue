<template>
  <q-page class="q-pa-md">
    <div class="text-h4 q-mb-md">Template Management</div>

    <div class="row q-gutter-md">
      <div class="col-12 col-md-8">
        <TemplateSelector />
      </div>

      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">Template Stats</div>
          </q-card-section>

          <q-card-section>
            <div class="q-gutter-y-sm">
              <div class="row justify-between">
                <span>Total Templates:</span>
                <span class="text-bold">{{
                  templateStore.templates.length
                }}</span>
              </div>
              <div class="row justify-between">
                <span>Default Templates:</span>
                <span class="text-bold">1</span>
              </div>
              <div class="row justify-between">
                <span>Custom Templates:</span>
                <span class="text-bold">{{ customTemplatesCount }}</span>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import TemplateSelector from "src/components/TemplateSelector.vue";
import { useTemplateStore } from "src/stores/template";
import { computed, onMounted } from "vue";

const templateStore = useTemplateStore();

const customTemplatesCount = computed(() => {
  return templateStore.templates.filter((t) => !t.is_default).length;
});

onMounted(() => {
  templateStore.loadTemplates();
});
</script>
