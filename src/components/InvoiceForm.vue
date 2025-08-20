<template>
  <q-form @submit="onSubmit" class="invoice-form">
    <div class="row q-gutter-md">
      <!-- Company Information -->
      <div class="col-12">
        <h6 class="text-h6 q-mb-md">Company Information</h6>
        <div class="row q-gutter-md">
          <div class="col-md-6 col-12">
            <q-input
              v-model="localInvoice.companyName"
              label="Company Name *"
              outlined
              :rules="[(val) => !!val || 'Company name is required']"
            />
          </div>
          <div class="col-md-6 col-12">
            <q-input
              v-model="localInvoice.invoiceNumber"
              label="Invoice Number"
              outlined
              readonly
              hint="Auto-generated"
            />
          </div>
        </div>
      </div>

      <!-- Invoice Details -->
      <div class="col-12">
        <h6 class="text-h6 q-mb-md">Invoice Details</h6>
        <div class="row q-gutter-md">
          <div class="col-md-3 col-6">
            <q-input
              v-model="invoiceDate"
              label="Invoice Date *"
              outlined
              type="date"
              :rules="[(val) => !!val || 'Invoice date is required']"
            />
          </div>
          <div class="col-md-3 col-6">
            <q-input v-model="dueDate" label="Due Date" outlined type="date" />
          </div>
          <div class="col-md-3 col-6">
            <q-select
              v-model="localInvoice.type"
              :options="invoiceTypeOptions"
              label="Invoice Type *"
              outlined
              emit-value
              map-options
              :rules="[(val) => !!val || 'Invoice type is required']"
            />
          </div>
          <div class="col-md-3 col-6">
            <q-select
              v-model="localInvoice.currency"
              :options="currencyOptions"
              label="Currency"
              outlined
              emit-value
              map-options
            />
          </div>
        </div>
      </div>

      <!-- Customer Information -->
      <div class="col-12">
        <h6 class="text-h6 q-mb-md">Customer Information</h6>
        <div class="row q-gutter-md">
          <div class="col-md-6 col-12">
            <q-input
              v-model="localInvoice.customerName"
              label="Customer Name *"
              outlined
              :rules="[(val) => !!val || 'Customer name is required']"
            />
          </div>
          <div class="col-md-6 col-12">
            <q-input
              v-model="localInvoice.customerEmail"
              label="Customer Email"
              outlined
              type="email"
            />
          </div>
          <div class="col-12">
            <q-input
              v-model="localInvoice.customerAddress"
              label="Customer Address"
              outlined
              type="textarea"
              rows="3"
            />
          </div>
          <div class="col-md-6 col-12">
            <q-input
              v-model="localInvoice.customerPhone"
              label="Customer Phone"
              outlined
            />
          </div>
          <div class="col-md-6 col-12">
            <q-input
              v-model="localInvoice.paymentMethod"
              label="Payment Method"
              outlined
            />
          </div>
        </div>
      </div>

      <!-- Invoice Items -->
      <div class="col-12">
        <div class="flex items-center justify-between q-mb-md">
          <h6 class="text-h6 q-ma-none">Invoice Items</h6>
          <q-btn
            color="primary"
            icon="add"
            label="Add Item"
            @click="addNewItem"
            size="sm"
          />
        </div>

        <div v-if="localInvoice.items.length === 0" class="text-center q-py-lg">
          <q-icon name="shopping_cart" size="3rem" color="grey-5" />
          <p class="text-grey-6 q-mt-md">No items added yet</p>
        </div>

        <div v-else class="items-list">
          <div
            v-for="(item, index) in localInvoice.items"
            :key="item.id"
            class="item-row q-mb-md q-pa-md"
            style="border: 1px solid #e0e0e0; border-radius: 8px"
          >
            <div class="row q-gutter-md items-center">
              <div class="col-md-4 col-12">
                <q-input
                  v-model="item.name"
                  label="Item Name *"
                  outlined
                  dense
                  @update:model-value="updateItem(item.id, 'name', $event)"
                />
              </div>
              <div class="col-md-2 col-6">
                <q-input
                  v-model.number="item.quantity"
                  label="Quantity *"
                  outlined
                  dense
                  type="number"
                  min="1"
                  step="1"
                  @update:model-value="updateItem(item.id, 'quantity', $event)"
                />
              </div>
              <div class="col-md-2 col-6">
                <q-input
                  v-model.number="item.price"
                  label="Price *"
                  outlined
                  dense
                  type="number"
                  min="0"
                  step="0.01"
                  :prefix="getCurrencySymbol(localInvoice.currency)"
                  @update:model-value="updateItem(item.id, 'price', $event)"
                />
              </div>
              <div class="col-md-2 col-6">
                <q-input
                  :model-value="
                    formatCurrency(item.total, localInvoice.currency)
                  "
                  label="Total"
                  outlined
                  dense
                  readonly
                />
              </div>
              <div class="col-md-1 col-6 text-center">
                <q-btn
                  color="negative"
                  icon="delete"
                  size="sm"
                  round
                  flat
                  @click="removeItem(item.id)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tax and Totals -->
      <div class="col-12">
        <h6 class="text-h6 q-mb-md">Tax & Totals</h6>
        <div class="row q-gutter-md">
          <div class="col-md-4 col-12">
            <q-input
              v-model.number="localInvoice.taxRate"
              label="Tax Rate (%)"
              outlined
              type="number"
              min="0"
              max="100"
              step="0.01"
              suffix="%"
              @update:model-value="calculateTotals"
            />
          </div>
          <div class="col-md-8 col-12">
            <div class="totals-summary q-pa-md bg-grey-1 rounded-borders">
              <div class="row q-gutter-md">
                <div class="col">
                  <div class="text-caption text-grey-7">Subtotal</div>
                  <div class="text-h6">
                    {{
                      formatCurrency(
                        localInvoice.subtotal,
                        localInvoice.currency
                      )
                    }}
                  </div>
                </div>
                <div class="col">
                  <div class="text-caption text-grey-7">Tax Amount</div>
                  <div class="text-h6">
                    {{
                      formatCurrency(
                        localInvoice.taxAmount,
                        localInvoice.currency
                      )
                    }}
                  </div>
                </div>
                <div class="col">
                  <div class="text-caption text-grey-7">Total Amount</div>
                  <div class="text-h6 text-primary">
                    {{
                      formatCurrency(
                        localInvoice.totalAmount,
                        localInvoice.currency
                      )
                    }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Additional Information -->
      <div class="col-12">
        <h6 class="text-h6 q-mb-md">Additional Information</h6>
        <div class="row q-gutter-md">
          <div class="col-md-6 col-12">
            <q-input
              v-model="localInvoice.additionalNotes"
              label="Additional Notes"
              outlined
              type="textarea"
              rows="4"
            />
          </div>
          <div class="col-md-6 col-12">
            <q-input
              v-model="localInvoice.termsAndConditions"
              label="Terms and Conditions"
              outlined
              type="textarea"
              rows="4"
            />
          </div>
        </div>
      </div>

      <!-- Form Actions -->
      <div class="col-12 q-pt-lg">
        <div class="flex justify-end q-gutter-sm">
          <q-btn label="Cancel" color="grey-7" flat @click="$emit('cancel')" />
          <q-btn
            label="Save Draft"
            color="orange"
            @click="saveDraft"
            :loading="saving"
          />
          <q-btn
            label="Save & Continue"
            color="primary"
            type="submit"
            :loading="saving"
          />
        </div>
      </div>
    </div>
  </q-form>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { useInvoiceStore } from "../stores/invoice";
import type {
  Invoice,
  InvoiceItem,
  InvoiceType,
  InvoiceStatus,
} from "../types/invoice";
import { generateInvoiceNumber } from "../utils/invoiceNumber";

interface Props {
  invoice?: Invoice;
  readonly?: boolean;
}

interface Emits {
  (e: "submit", invoice: Invoice): void;
  (e: "cancel"): void;
  (e: "save-draft", invoice: Invoice): void;
}

const props = withDefaults(defineProps<Props>(), {
  readonly: false,
});

const emit = defineEmits<Emits>();
const invoiceStore = useInvoiceStore();

// Form state
const saving = ref(false);
const localInvoice = ref<Invoice>({
  invoiceNumber: generateInvoiceNumber(),
  companyName: "",
  invoiceDate: new Date(),
  customerName: "",
  items: [],
  subtotal: 0,
  taxRate: 0,
  taxAmount: 0,
  totalAmount: 0,
  type: "product_selling" as InvoiceType,
  templateId: "",
  status: "draft" as InvoiceStatus,
  currency: "USD",
});

// Computed date strings for form inputs
const invoiceDate = computed({
  get: () => localInvoice.value.invoiceDate.toISOString().split("T")[0],
  set: (value: string) => {
    localInvoice.value.invoiceDate = new Date(value);
  },
});

const dueDate = computed({
  get: () => localInvoice.value.dueDate?.toISOString().split("T")[0] || "",
  set: (value: string) => {
    localInvoice.value.dueDate = value ? new Date(value) : new Date();
  },
});

// Options for select inputs
const invoiceTypeOptions = [
  { label: "Product Selling Invoice", value: "product_selling" },
  { label: "Product Purchase Invoice", value: "product_purchase" },
  { label: "Employee Salary Invoice", value: "employee_salary" },
];

const currencyOptions = [
  { label: "USD - US Dollar", value: "USD" },
  { label: "EUR - Euro", value: "EUR" },
  { label: "GBP - British Pound", value: "GBP" },
  { label: "INR - Indian Rupee", value: "INR" },
  { label: "CAD - Canadian Dollar", value: "CAD" },
  { label: "AUD - Australian Dollar", value: "AUD" },
];

// Initialize form with existing invoice data
onMounted(() => {
  if (props.invoice) {
    localInvoice.value = { ...props.invoice };
  } else if (invoiceStore.currentInvoice) {
    localInvoice.value = { ...invoiceStore.currentInvoice };
  }
});

// Watch for changes in the store
watch(
  () => invoiceStore.currentInvoice,
  (newInvoice) => {
    if (newInvoice && !props.invoice) {
      localInvoice.value = { ...newInvoice };
    }
  },
  { deep: true }
);

// Methods
const addNewItem = () => {
  const newItem: InvoiceItem = {
    id: crypto.randomUUID(),
    name: "",
    quantity: 1,
    price: 0,
    total: 0,
  };

  localInvoice.value.items.push(newItem);
};

const removeItem = (itemId: string) => {
  localInvoice.value.items = localInvoice.value.items.filter(
    (item) => item.id !== itemId
  );
  calculateTotals();
};

const updateItem = (itemId: string, field: keyof InvoiceItem, value: any) => {
  const itemIndex = localInvoice.value.items.findIndex(
    (item) => item.id === itemId
  );
  if (itemIndex !== -1) {
    const item = localInvoice.value.items[itemIndex];
    if (item) {
      (item as any)[field] = value;

      if (field === "quantity" || field === "price") {
        item.total = item.quantity * item.price;
        calculateTotals();
      }
    }
  }
};

const calculateTotals = () => {
  const subtotal = localInvoice.value.items.reduce(
    (sum, item) => sum + item.total,
    0
  );
  const taxAmount = subtotal * (localInvoice.value.taxRate / 100);
  const totalAmount = subtotal + taxAmount;

  localInvoice.value.subtotal = subtotal;
  localInvoice.value.taxAmount = taxAmount;
  localInvoice.value.totalAmount = totalAmount;
};

const formatCurrency = (amount: number, currency: string): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
};

const getCurrencySymbol = (currency: string): string => {
  const symbols: Record<string, string> = {
    USD: "U",
    EUR: "€",
    GBP: "£",
    INR: "₹",
    CAD: "C",
    AUD: "A",
  };
  return symbols[currency] || currency;
};

const onSubmit = () => {
  calculateTotals();
  localInvoice.value.updatedAt = new Date();
  emit("submit", localInvoice.value);
};

const saveDraft = () => {
  calculateTotals();
  localInvoice.value.status = "draft" as InvoiceStatus;
  localInvoice.value.updatedAt = new Date();
  emit("save-draft", localInvoice.value);
};

// Watch for item changes to recalculate totals
watch(() => localInvoice.value.items, calculateTotals, { deep: true });
watch(() => localInvoice.value.taxRate, calculateTotals);
</script>

<style scoped>
.invoice-form {
  max-width: 1200px;
  margin: 0 auto;
}

.totals-summary {
  border: 1px solid #e0e0e0;
}

.item-row {
  transition: box-shadow 0.3s ease;
}

.item-row:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
