<template>
  <q-page class="q-pa-md">
    <div class="row justify-between items-center q-mb-md">
      <div class="text-h4">Invoice Editor</div>
      <div class="q-gutter-sm">
        <q-btn
          color="primary"
          label="Save & Continue"
          icon="save"
          @click="saveAndContinue"
          :loading="saving"
        />
        <q-btn
          color="secondary"
          label="Preview"
          icon="preview"
          @click="showPreview = true"
        />
      </div>
    </div>

    <div class="row q-gutter-md">
      <!-- Invoice Form -->
      <div class="col-12 col-lg-8">
        <InvoiceForm />
      </div>

      <!-- Quick Actions -->
      <div class="col-12 col-lg-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">Quick Actions</div>
          </q-card-section>

          <q-card-section>
            <div class="q-gutter-y-sm">
              <q-btn
                color="positive"
                label="Save Draft"
                icon="drafts"
                @click="saveDraft"
                :loading="saving"
                class="full-width"
              />

              <q-btn
                color="info"
                label="Duplicate Invoice"
                icon="content_copy"
                @click="duplicateInvoice"
                class="full-width"
              />

              <q-btn
                color="warning"
                label="Reset Form"
                icon="refresh"
                @click="confirmReset"
                class="full-width"
              />
            </div>
          </q-card-section>

          <!-- Validation Status -->
          <q-card-section>
            <div class="text-subtitle2 q-mb-sm">Validation Status</div>
            <div
              v-for="error in validationErrors"
              :key="error"
              class="text-negative text-caption"
            >
              <q-icon name="error" size="16px" class="q-mr-xs" />
              {{ error }}
            </div>
            <div v-if="isValid" class="text-positive text-caption">
              <q-icon name="check_circle" size="16px" class="q-mr-xs" />
              Invoice is valid
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Preview Dialog -->
    <q-dialog v-model="showPreview" maximized>
      <InvoicePreview @close="showPreview = false" />
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useInvoiceStore } from "src/stores/invoice";
import { useInvoice } from "src/composables/useInvoice";
import InvoiceForm from "./InvoiceForm.vue";
import InvoicePreview from "./InvoicePreview.vue";

const router = useRouter();
const $q = useQuasar();
const invoiceStore = useInvoiceStore();
const { validateInvoice } = useInvoice();

const saving = ref(false);
const showPreview = ref(false);

const isValid = computed(() => validateInvoice.value.isValid);
const validationErrors = computed(() => validateInvoice.value.errors);

const saveAndContinue = async () => {
  if (!isValid.value) {
    $q.notify({
      type: "negative",
      message: "Please fix validation errors before saving",
    });
    return;
  }

  saving.value = true;
  try {
    await invoiceStore.saveInvoice();
    $q.notify({
      type: "positive",
      message: "Invoice saved successfully!",
    });
    router.push("/invoices");
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error saving invoice",
    });
  } finally {
    saving.value = false;
  }
};

const saveDraft = async () => {
  saving.value = true;
  try {
    await invoiceStore.saveInvoice();
    $q.notify({
      type: "positive",
      message: "Draft saved successfully!",
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error saving draft",
    });
  } finally {
    saving.value = false;
  }
};

const duplicateInvoice = () => {
  const currentInvoice = { ...invoiceStore.currentInvoice };
  currentInvoice.id = "";
  currentInvoice.invoice_number = invoiceStore.generateInvoiceNumber();
  currentInvoice.invoice_date =
    new Date().toISOString().split("T")[0] ?? new Date().toISOString();

  invoiceStore.currentInvoice = currentInvoice;

  $q.notify({
    type: "info",
    message: "Invoice duplicated with new number",
  });
};

const confirmReset = () => {
  $q.dialog({
    title: "Reset Form",
    message:
      "Are you sure you want to reset the form? All unsaved changes will be lost.",
    cancel: true,
    persistent: true,
  }).onOk(() => {
    invoiceStore.resetCurrentInvoice();
    $q.notify({
      type: "info",
      message: "Form reset successfully",
    });
  });
};
</script>
