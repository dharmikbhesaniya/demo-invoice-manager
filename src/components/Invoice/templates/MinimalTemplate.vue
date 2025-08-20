<template>
  <div class="minimal-template" :class="{ 'preview-mode': previewMode }">
    <div class="invoice-container">
      <!-- Header -->
      <div class="header">
        <div class="company-info">
          <h1>{{ invoice.companyName }}</h1>
          <div class="contact-info">
            {{ invoice.companyAddress }} • {{ invoice.companyPhone }} • {{ invoice.companyEmail }}
          </div>
        </div>
        <div class="invoice-info">
          <div class="invoice-number">{{ invoice.invoiceNumber }}</div>
          <div class="date">{{ formatDate(invoice.date) }}</div>
        </div>
      </div>

      <!-- Customer -->
      <div class="customer-section">
        <div class="label">Bill To</div>
        <div class="customer-name">{{ invoice.customerName }}</div>
        <div v-if="invoice.customerAddress" class="customer-address">
          {{ invoice.customerAddress }}
        </div>
      </div>

      <!-- Items -->
      <div class="items-section">
        <div class="items-header">
          <span>Description</span>
          <span>Qty</span>
          <span>Rate</span>
          <span>Amount</span>
        </div>
        <div v-for="item in invoice.items" :key="item.id" class="item-row">
          <span class="item-desc">
            <strong>{{ item.name }}</strong>
            <div v-if="item.description" class="desc">{{ item.description }}</div>
          </span>
          <span>{{ item.quantity }}</span>
          <span>{{ formatCurrency(item.unitPrice) }}</span>
          <span>{{ formatCurrency(item.total) }}</span>
        </div>
      </div>

      <!-- Totals -->
      <div class="totals-section">
        <div class="total-line">
          <span>Subtotal</span>
          <span>{{ formatCurrency(invoice.subtotal) }}</span>
        </div>
        <div v-if="invoice.taxRate > 0" class="total-line">
          <span>Tax ({{ invoice.taxRate }}%)</span>
          <span>{{ formatCurrency(invoice.taxAmount) }}</span>
        </div>
        <div class="total-line final">
          <span>Total</span>
          <span>{{ formatCurrency(invoice.totalAmount) }}</span>
        </div>
      </div>

      <!-- Footer -->
      <div v-if="invoice.additionalNotes || invoice.terms" class="footer">
        <div v-if="invoice.additionalNotes" class="notes">
          <strong>Notes:</strong> {{ invoice.additionalNotes }}
        </div>
        <div v-if="invoice.terms" class="terms"><strong>Terms:</strong> {{ invoice.terms }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Invoice } from 'src/types/invoice';

interface Props {
  invoice: Invoice;
  previewMode?: boolean;
}

withDefaults(defineProps<Props>(), {
  previewMode: false,
});

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString();
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
</script>

<style scoped>
.minimal-template {
  background: white;
  color: #333;
  font-family: 'Helvetica', sans-serif;
  line-height: 1.4;
}

.invoice-container {
  max-width: 700px;
  margin: 0 auto;
  padding: 60px 40px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 60px;
}

.company-info h1 {
  font-size: 1.8rem;
  font-weight: 300;
  margin: 0 0 8px 0;
  color: #000;
}

.contact-info {
  font-size: 0.9rem;
  color: #666;
}

.invoice-info {
  text-align: right;
}

.invoice-number {
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 5px;
}

.date {
  color: #666;
  font-size: 0.9rem;
}

.customer-section {
  margin-bottom: 50px;
}

.label {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #999;
  margin-bottom: 8px;
}

.customer-name {
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 5px;
}

.customer-address {
  color: #666;
  font-size: 0.9rem;
}

.items-section {
  margin-bottom: 40px;
}

.items-header {
  display: grid;
  grid-template-columns: 2fr 80px 100px 100px;
  gap: 20px;
  padding: 15px 0;
  border-bottom: 1px solid #ddd;
  font-weight: bold;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.item-row {
  display: grid;
  grid-template-columns: 2fr 80px 100px 100px;
  gap: 20px;
  padding: 15px 0;
  border-bottom: 1px solid #eee;
}

.item-row:last-child {
  border-bottom: none;
}

.item-desc .desc {
  font-size: 0.85rem;
  color: #666;
  margin-top: 3px;
}

.item-row span:nth-child(2),
.item-row span:nth-child(3),
.item-row span:nth-child(4) {
  text-align: right;
}

.totals-section {
  margin-left: auto;
  width: 300px;
  margin-bottom: 40px;
}

.total-line {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.total-line.final {
  border-top: 2px solid #000;
  padding-top: 15px;
  margin-top: 10px;
  font-weight: bold;
  font-size: 1.1rem;
}

.footer {
  margin-top: 60px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.notes,
.terms {
  margin-bottom: 15px;
  font-size: 0.9rem;
  color: #666;
}
</style>
