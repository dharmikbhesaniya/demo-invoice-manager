<template>
  <q-card class="invoice-form">
    <q-card-section>
      <div class="text-h6">Invoice Details</div>
    </q-card-section>

    <q-card-section>
      <div class="row q-gutter-md">
        <!-- Company Information -->
        <div class="col-12">
          <div class="text-subtitle1 q-mb-md">Company Information</div>
          <div class="row q-gutter-md">
            <q-input
              v-model="invoice.companyName"
              label="Company Name *"
              outlined
              class="col-12 col-md-5"
              :rules="[(val) => !!val || 'Company name is required']"
            />
            <q-input
              v-model="invoice.companyEmail"
              label="Company Email"
              outlined
              type="email"
              class="col-12 col-md-5"
            />
          </div>
          <div class="row q-gutter-md q-mt-sm">
            <q-input
              v-model="invoice.companyAddress"
              label="Company Address"
              outlined
              type="textarea"
              rows="2"
              class="col-12 col-md-7"
            />
            <q-input
              v-model="invoice.companyPhone"
              label="Company Phone"
              outlined
              class="col-12 col-md-4"
            />
          </div>
        </div>

        <!-- Invoice Details -->
        <div class="col-12">
          <div class="text-subtitle1 q-mb-md">Invoice Details</div>
          <div class="row q-gutter-md">
            <q-input
              v-model="invoice.invoiceNumber"
              label="Invoice Number *"
              outlined
              class="col-12 col-md-3"
              :rules="[(val) => !!val || 'Invoice number is required']"
            />
            <q-input
              v-model="invoice.date"
              label="Invoice Date *"
              outlined
              type="date"
              class="col-12 col-md-3"
              :rules="[(val) => !!val || 'Date is required']"
            />
            <q-input
              v-model="invoice.dueDate"
              label="Due Date"
              outlined
              type="date"
              class="col-12 col-md-3"
            />
            <q-select
              v-model="invoice.status"
              :options="statusOptions"
              label="Status"
              outlined
              class="col-12 col-md-2"
            />
          </div>
        </div>

        <!-- Customer Information -->
        <div class="col-12">
          <div class="text-subtitle1 q-mb-md">Customer Information</div>
          <div class="row q-gutter-md">
            <q-input
              v-model="invoice.customerName"
              label="Customer Name *"
              outlined
              class="col-12 col-md-5"
              :rules="[(val) => !!val || 'Customer name is required']"
            />
            <q-input
              v-model="invoice.customerEmail"
              label="Customer Email"
              outlined
              type="email"
              class="col-12 col-md-5"
            />
          </div>
          <div class="row q-gutter-md q-mt-sm">
            <q-input
              v-model="invoice.customerAddress"
              label="Customer Address"
              outlined
              type="textarea"
              rows="2"
              class="col-12 col-md-7"
            />
            <q-input
              v-model="invoice.customerPhone"
              label="Customer Phone"
              outlined
              class="col-12 col-md-4"
            />
          </div>
        </div>

        <!-- Template Selection -->
        <div class="col-12">
          <div class="text-subtitle1 q-mb-md">Template Selection</div>
          <q-select
            v-model="invoice.templateId"
            :options="templateOptions"
            option-value="id"
            option-label="name"
            emit-value
            map-options
            label="Invoice Template"
            outlined
            class="col-12 col-md-6"
          />
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { useInvoiceStore } from "src/stores/invoiceStore";
import { Invoice } from "src/types/invoice";
import { computed } from "vue";

interface Props {
  invoice: Invoice;
}

defineProps<Props>();

const invoiceStore = useInvoiceStore();

const statusOptions = ["draft", "sent", "paid", "overdue"];

const templateOptions = computed(() => invoiceStore.templates);
</script>
