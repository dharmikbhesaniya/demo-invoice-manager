<template>
  <q-page padding>
    <div class="row justify-between items-center q-mb-lg">
      <div class="text-h4">Create Custom Form</div>
      <div class="q-gutter-sm">
        <q-btn
          color="secondary"
          label="Preview"
          icon="preview"
          @click="showPreview = true"
          :disable="formFields.length === 0"
        />
        <q-btn
          color="primary"
          label="Save Form"
          icon="save"
          @click="saveForm"
          :loading="loading"
        />
      </div>
    </div>

    <div class="row q-gutter-lg">
      <!-- Form Builder -->
      <div class="col-12 col-lg-8">
        <q-card>
          <q-card-section>
            <div class="row q-gutter-md q-mb-lg">
              <div class="col-12 col-md-6">
                <q-input
                  v-model="formData.name"
                  label="Form Name"
                  outlined
                  :rules="[(val) => !!val || 'Form name is required']"
                />
              </div>
              <div class="col-12 col-md-6">
                <q-input
                  v-model="formData.description"
                  label="Description"
                  outlined
                />
              </div>
            </div>

            <q-btn
              color="primary"
              icon="add"
              label="Add Field"
              @click="addField"
              class="q-mb-md"
            />

            <div class="fields-container">
              <draggable
                v-model="formFields"
                item-key="id"
                handle=".drag-handle"
              >
                <template #item="{ element, index }">
                  <FormFieldBuilder
                    :field="element"
                    :index="index"
                    :existing-keys="existingKeys"
                    @update="updateField(index, $event)"
                    @delete="deleteField(index)"
                    class="q-mb-md"
                  />
                </template>
              </draggable>
            </div>

            <div
              v-if="formFields.length === 0"
              class="text-center text-grey-6 q-pa-xl"
            >
              <q-icon name="add_box" size="64px" />
              <p class="text-h6">No fields added</p>
              <p>Click "Add Field" to start building your form</p>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Field Properties Panel -->
      <div class="col-12 col-lg-4">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Form Summary</div>
            <div class="q-gutter-sm">
              <div><strong>Fields:</strong> {{ formFields.length }}</div>
              <div>
                <strong>Required Fields:</strong> {{ requiredFieldsCount }}
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Preview Dialog -->
    <q-dialog v-model="showPreview" maximized>
      <q-card>
        <q-card-section class="row items-center">
          <div class="text-h6">Form Preview: {{ formData.name }}</div>
          <q-space />
          <q-btn flat round icon="close" @click="showPreview = false" />
        </q-card-section>

        <q-card-section>
          <CustomFormRenderer :form="previewForm" :data="{}" preview-mode />
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useQuasar } from "quasar";
// import  useCustomFormStore  from "src/tores/custom-form";
import { CustomForm, CustomFormField } from "src/types/custom-form";
import { v4 as uuidv4 } from "uuid";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import draggable from "vuedraggable";
import CustomFormRenderer from "./CustomFormRenderer.vue";
import FormFieldBuilder from "./FormFieldBuilder.vue";
import { useCustomFormStore } from "src/stores/custom-form";

const router = useRouter();
const $q = useQuasar();
const customFormStore = useCustomFormStore();
const { loading } = storeToRefs(customFormStore);

// State
const formData = ref<Omit<CustomForm, "form_fields">>({
  name: "",
  description: "",
});

const formFields = ref<CustomFormField[]>([]);
const showPreview = ref(false);

// Computed
const existingKeys = computed(() => formFields.value.map((field) => field.key));

const requiredFieldsCount = computed(
  () => formFields.value.filter((field) => field.required).length
);

const previewForm = computed(
  (): CustomForm => ({
    ...formData.value,
    form_fields: formFields.value,
  })
);

// Methods
const addField = () => {
  const newField: CustomFormField = {
    id: uuidv4(),
    key: `field_${Date.now()}`,
    label: "New Field",
    type: "text",
    required: false,
    width: "full",
  };

  formFields.value.push(newField);
};

const updateField = (index: number, updatedField: CustomFormField) => {
  formFields.value[index] = updatedField;
};

const deleteField = (index: number) => {
  $q.dialog({
    title: "Delete Field",
    message: "Are you sure you want to delete this field?",
    cancel: true,
    persistent: true,
  }).onOk(() => {
    formFields.value.splice(index, 1);
  });
};

const saveForm = async () => {
  if (!formData.value.name) {
    $q.notify({
      type: "negative",
      message: "Please enter a form name",
    });
    return;
  }

  if (formFields.value.length === 0) {
    $q.notify({
      type: "negative",
      message: "Please add at least one field",
    });
    return;
  }

  try {
    const customForm: CustomForm = {
      ...formData.value,
      form_fields: formFields.value,
    };

    await customFormStore.saveCustomForm(customForm);

    $q.notify({
      type: "positive",
      message: "Custom form saved successfully!",
    });

    router.push("/custom-forms");
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error saving form",
    });
  }
};
</script>

<style scoped>
.fields-container {
  min-height: 200px;
}
</style>
