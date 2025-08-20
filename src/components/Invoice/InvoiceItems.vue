<template>
  <q-card class="invoice-items">
    <q-card-section>
      <div class="row items-center justify-between">
        <div class="text-h6">Invoice Items</div>
        <q-btn color="primary" icon="add" label="Add Item" @click="addNewItem" unelevated />
      </div>
    </q-card-section>

    <q-card-section>
      <div v-if="invoice.items.length === 0" class="text-center text-grey-6 q-py-xl">
        <q-icon name="inventory_2" size="4rem" class="q-mb-md" />
        <div class="text-h6">No items added yet</div>
        <div class="text-subtitle2">Click "Add Item" to get started</div>
      </div>

      <div v-else>
        <div v-for="(item, index) in invoice.items" :key="item.id" class="item-row q-mb-md">
          <q-card bordered>
            <q-card-section>
              <div class="row q-gutter-md items-end">
                <q-input
                  v-model="item.name"
                  label="Item Name *"
                  outlined
                  class="col-12 col-md-3"
                  :rules="[(val) => !!val || 'Item name is required']"
                />
                <q-input
                  v-model="item.description"
                  label="Description"
                  outlined
                  type="textarea"
                  rows="1"
                  class="col-12 col-md-3"
                />
                <q-input
                  v-model.number="item.quantity"
                  label="Quantity *"
                  outlined
                  type="number"
                  min="0"
                  step="0.01"
                  class="col-12 col-md-1"
                  @update:model-value="updateTotal(item)"
                />
                <q-input
                  v-model.number="item.unitPrice"
                  label="Unit Price *"
                  outlined
                  type="number"
                  min="0"
                  step="0.01"
                  prefix="$"
                  class="col-12 col-md-2"
                  @update:model-value="updateTotal(item)"
                />
                <q-input
                  :model-value="formatCurrency(item.total)"
                  label="Total"
                  outlined
                  readonly
                  class="col-12 col-md-2"
                />
                <q-btn
                  color="negative"
                  icon="delete"
                  flat
                  round
                  @click="removeItem(item.id)"
                  class="col-auto"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Totals Section -->
        <q-card bordered class="q-mt-lg">
          <q-card-section>
            <div class="row justify-end">
              <div class="col-12 col-md-6">
                <div class="row q-gutter-md">
                  <q-input
                    v-model.number="invoice.taxRate"
                    label="Tax Rate (%)"
                    outlined
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    class="col-12"
                    @update:model-value="calculateTotals"
                  />
                </div>

                <div class="q-mt-md">
                  <div class="row justify-between q-mb-sm">
                    <span class="text-subtitle2">Subtotal:</span>
                    <span class="text-subtitle2">{{ formatCurrency(invoice.subtotal) }}</span>
                  </div>
                  <div class="row justify-between q-mb-sm">
                    <span class="text-subtitle2">Tax ({{ invoice.taxRate }}%):</span>
                    <span class="text-subtitle2">{{ formatCurrency(invoice.taxAmount) }}</span>
                  </div>
                  <q-separator class="q-my-sm" />
                  <div class="row justify-between">
                    <span class="text-h6 text-weight-bold">Total:</span>
                    <span class="text-h6 text-weight-bold text-primary">
                      {{ formatCurrency(invoice.totalAmount) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { useInvoiceStore } from 'src/stores/invoiceStore';
import { Invoice, InvoiceItem } from 'src/types/invoice';

interface Props {
  invoice: Invoice;
}

const props = defineProps<Props>();

const invoiceStore = useInvoiceStore();

const addNewItem = () => {
  invoiceStore.addItem(props.invoice);
};

const removeItem = (itemId: string) => {
  invoiceStore.removeItem(props.invoice, itemId);
};

const updateTotal = (item: InvoiceItem) => {
  invoiceStore.updateItemTotal(item);
  calculateTotals();
};

const calculateTotals = () => {
  invoiceStore.calculateTotals(props.invoice);
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
</script>
