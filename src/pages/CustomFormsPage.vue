<template>
  <q-page padding>
    <div class="row justify-between items-center q-mb-lg">
      <div class="text-h4">Custom Forms</div>
      <q-btn
        color="primary"
        label="Create New Form"
        icon="add"
        to="/custom-forms/create"
      />
    </div>

    <q-table
      :rows="customForms"
      :columns="columns"
      :loading="loading"
      row-key="id"
    >
      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn flat round icon="edit" size="sm" />
          <q-btn flat round icon="delete" size="sm" color="negative" />
        </q-td>
      </template>
    </q-table>
  </q-page>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useCustomFormStore } from "src/stores/custom-form";
import { onMounted } from "vue";

const customFormStore = useCustomFormStore();
const { customForms, loading } = storeToRefs(customFormStore);

const columns = [
  { name: "name", label: "Form Name", field: "name", align: "left" as const },
  {
    name: "description",
    label: "Description",
    field: "description",
    align: "left" as const,
  },
  {
    name: "fields_count",
    label: "Fields",
    field: (row: any) => row.form_fields.length,
    align: "center" as const,
  },
  {
    name: "created_at",
    label: "Created",
    field: "created_at",
    align: "left" as const,
    format: (val: string) => new Date(val).toLocaleDateString(),
  },
  {
    name: "actions",
    label: "Actions",
    field: "actions",
    align: "center" as const,
  },
];

onMounted(() => {
  customFormStore.loadCustomForms();
});
</script>
