<template>
  <q-card class="invoice-form">
    <q-card-section>
      <div class="text-h6">Invoice Details</div>
    </q-card-section>

    <q-card-section>
      <div class="row q-gutter-md">
        <div class="col-12 col-md-6">
          <q-input
            v-model="invoice.company_name"
            label="Company Name"
            outlined
            dense
            :rules="[(val) => !!val || 'Company name is required']"
          />
        </div>

        <div class="col-12 col-md-6">
          <q-input
            v-model="invoice.customer_name"
            label="Customer Name"
            outlined
            dense
            :rules="[(val) => !!val || 'Customer name is required']"
          />
        </div>

        <div class="col-12 col-md-6">
          <q-input
            v-model="invoice.invoice_date"
            label="Invoice Date"
            type="date"
            outlined
            dense
          />
        </div>

        <div class="col-12 col-md-6">
          <q-select
            v-model="invoice.invoice_type"
            :options="invoiceTypeOptions"
            label="Invoice Type"
            outlined
            dense
            emit-value
            map-options
          />
        </div>

        <div class="col-12">
          <q-input
            v-model="invoice.invoice_number"
            label="Invoice Number"
            outlined
            dense
            readonly
            hint="Auto-generated"
          >
            <template #append>
              <q-btn flat icon="refresh" @click="generateNumber" size="sm" />
            </template>
          </q-input>
        </div>
      </div>
    </q-card-section>

    <!-- Items Section -->
    <q-card-section>
      <div class="text-h6 q-mb-md">Items</div>

      <div class="q-mb-md">
        <q-btn
          color="primary"
          icon="add"
          label="Add Item"
          @click="showAddItemDialog = true"
        />
      </div>

      <q-table
        :rows="invoice.items"
        :columns="itemColumns"
        row-key="name"
        dense
        flat
        bordered
      >
        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              flat
              round
              icon="edit"
              size="sm"
              @click="editItem(props.rowIndex)"
            />
            <q-btn
              flat
              round
              icon="delete"
              size="sm"
              color="negative"
              @click="removeItem(props.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>

      <div class="row justify-end q-mt-md">
        <div class="text-h6">
          Total: {{ formatCurrency(invoice.total_amount) }}
        </div>
      </div>
    </q-card-section>

    <!-- Additional Notes -->
    <q-card-section>
      <!-- <q-input
        v-model="invoice.additional_notes"
        label="Additional Notes"
        type="textarea"
        outlined
        rows="3"
      /> -->
      <q-editor
        v-model="(invoice.additional_notes as string)"
        label="Additional Notes"
        outlined
        rows="3"
        min-height="5rem"
      />

      <q-input
        v-model="invoice.terms_conditions"
        label="Terms and Conditions"
        type="textarea"
        outlined
        rows="3"
        class="q-mt-md"
      />
    </q-card-section>
  </q-card>

  <!-- Add Item Dialog -->
  <q-dialog v-model="showAddItemDialog" persistent>
    <q-card style="min-width: 400px">
      <q-card-section>
        <div class="text-h6">Add Item</div>
      </q-card-section>

      <q-card-section>
        <q-input
          v-model="newItem.name"
          label="Item Name"
          outlined
          dense
          class="q-mb-md"
        />

        <q-input
          v-model.number="newItem.quantity"
          label="Quantity"
          type="number"
          outlined
          dense
          class="q-mb-md"
        />

        <q-input
          v-model.number="newItem.price"
          label="Price"
          type="number"
          step="0.01"
          outlined
          dense
        />

        <div class="q-mt-md text-right">
          <strong
            >Total:
            {{ formatCurrency(newItem.quantity * newItem.price || 0) }}</strong
          >
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" @click="cancelAddItem" />
        <q-btn
          color="primary"
          label="Add"
          @click="addItem"
          :disable="!isNewItemValid"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { useInvoice } from "src/composables/useInvoice";
import { useInvoiceStore } from "src/stores/invoice";
import { InvoiceType } from "src/types/invoice";
import { computed, ref } from "vue";

const invoiceStore = useInvoiceStore();
const { formatCurrency } = useInvoice();

const invoice = computed(() => invoiceStore.currentInvoice);
const showAddItemDialog = ref(false);

const newItem = ref({
  name: "",
  quantity: 1,
  price: 0,
});

const invoiceTypeOptions = [
  { label: "Product Selling", value: InvoiceType.PRODUCT_SELLING },
  { label: "Product Purchase", value: InvoiceType.PRODUCT_PURCHASE },
  { label: "Employee Salary", value: InvoiceType.EMPLOYEE_SALARY },
];

const itemColumns = [
  { name: "name", label: "Item Name", field: "name", align: "left" as const },
  {
    name: "quantity",
    label: "Quantity",
    field: "quantity",
    align: "right" as const,
  },
  {
    name: "price",
    label: "Price",
    field: "price",
    align: "right" as const,
    format: (val: number) => formatCurrency(val),
  },
  {
    name: "total",
    label: "Total",
    field: "total",
    align: "right" as const,
    format: (val: number) => formatCurrency(val),
  },
  {
    name: "actions",
    label: "Actions",
    field: "actions",
    align: "center" as const,
  },
];

const isNewItemValid = computed(() => {
  return (
    newItem.value.name.trim() &&
    newItem.value.quantity > 0 &&
    newItem.value.price > 0
  );
});

const generateNumber = () => {
  invoice.value.invoice_number = invoiceStore.generateInvoiceNumber();
};

const addItem = () => {
  invoiceStore.addItem(newItem.value);
  cancelAddItem();
};

const editItem = (index: number) => {
  // Implementation for editing item
  console.log("Edit item:", index);
};

const removeItem = (index: number) => {
  invoiceStore.removeItem(index);
};

const cancelAddItem = () => {
  newItem.value = { name: "", quantity: 1, price: 0 };
  showAddItemDialog.value = false;
};

// Generate initial invoice number if empty
if (!invoice.value.invoice_number) {
  generateNumber();
}
</script>
