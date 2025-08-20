<template>
  <q-card class="invoice-notes">
    <q-card-section>
      <div class="text-h6">Additional Information</div>
    </q-card-section>

    <q-card-section>
      <div class="row q-gutter-md">
        <q-input
          v-model="invoice.additionalNotes"
          label="Additional Notes"
          outlined
          type="textarea"
          rows="3"
          class="col-12"
          hint="Any additional information about this invoice"
        />
        <q-input
          v-model="invoice.terms"
          label="Terms & Conditions"
          outlined
          type="textarea"
          rows="3"
          class="col-12"
          hint="Payment terms, conditions, and policies"
        />
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { Invoice } from 'src/types/invoice';

interface Props {
  invoice: Invoice;
}

defineProps<Props>();
</script>
