<template>
  <div class="modern-template" :class="{ 'preview-mode': previewMode }">
    <div class="invoice-container">
      <!-- Header -->
      <div class="invoice-header">
        <div class="company-info">
          <h1 class="company-name">{{ invoice.companyName }}</h1>
          <div v-if="invoice.companyAddress" class="company-address">
            {{ invoice.companyAddress }}
          </div>
          <div class="company-contact">
            <span v-if="invoice.companyPhone">{{ invoice.companyPhone }}</span>
            <span v-if="invoice.companyEmail" class="q-ml-md">{{ invoice.companyEmail }}</span>
          </div>
        </div>
        <div class="invoice-title">
          <h2>INVOICE</h2>
          <div class="invoice-number"># {{ invoice.invoiceNumber }}</div>
        </div>
      </div>

      <!-- Invoice Details -->
      <div class="invoice-details">
        <div class="customer-info">
          <h3>Bill To:</h3>
          <div class="customer-name">{{ invoice.customerName }}</div>
          <div v-if="invoice.customerAddress" class="customer-address">
            {{ invoice.customerAddress }}
          </div>
          <div class="customer-contact">
            <div v-if="invoice.customerPhone">{{ invoice.customerPhone }}</div>
            <div v-if="invoice.customerEmail">{{ invoice.customerEmail }}</div>
          </div>
        </div>
        <div class="invoice-meta">
          <div class="meta-row">
            <span class="meta-label">Invoice Date:</span>
            <span class="meta-value">{{ formatDate(invoice.date) }}</span>
          </div>
          <div v-if="invoice.dueDate" class="meta-row">
            <span class="meta-label">Due Date:</span>
            <span class="meta-value">{{ formatDate(invoice.dueDate) }}</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Status:</span>
            <span class="meta-value" :class="`status-${invoice.status}`">{{
              invoice.status.toUpperCase()
            }}</span>
          </div>
        </div>
      </div>

      <!-- Items Table -->
      <div class="invoice-items">
        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in invoice.items" :key="item.id">
              <td class="item-name">{{ item.name }}</td>
              <td class="item-description">{{ item.description || '-' }}</td>
              <td class="item-quantity">{{ item.quantity }}</td>
              <td class="item-price">{{ formatCurrency(item.unitPrice) }}</td>
              <td class="item-total">{{ formatCurrency(item.total) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Totals -->
      <div class="invoice-totals">
        <div class="totals-section">
          <div class="total-row">
            <span class="total-label">Subtotal:</span>
            <span class="total-value">{{ formatCurrency(invoice.subtotal) }}</span>
          </div>
          <div v-if="invoice.taxRate > 0" class="total-row">
            <span class="total-label">Tax ({{ invoice.taxRate }}%):</span>
            <span class="total-value">{{ formatCurrency(invoice.taxAmount) }}</span>
          </div>
          <div class="total-row total-final">
            <span class="total-label">Total:</span>
            <span class="total-value">{{ formatCurrency(invoice.totalAmount) }}</span>
          </div>
        </div>
      </div>

      <!-- Notes and Terms -->
      <div v-if="invoice.additionalNotes || invoice.terms" class="invoice-footer">
        <div v-if="invoice.additionalNotes" class="notes-section">
          <h4>Notes:</h4>
          <p>{{ invoice.additionalNotes }}</p>
        </div>
        <div v-if="invoice.terms" class="terms-section">
          <h4>Terms & Conditions:</h4>
          <p>{{ invoice.terms }}</p>
        </div>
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
.modern-template {
  background: white;
  color: #333;
  font-family: 'Arial', sans-serif;
}

.invoice-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px;
}

.preview-mode .invoice-container {
  padding: 20px;
  font-size: 14px;
}

.invoice-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 3px solid #2196f3;
}

.company-name {
  font-size: 2.5rem;
  font-weight: bold;
  color: #2196f3;
  margin: 0 0 10px 0;
}

.company-address {
  color: #666;
  margin-bottom: 5px;
}

.company-contact {
  color: #666;
  font-size: 0.9rem;
}

.invoice-title h2 {
  font-size: 2.5rem;
  font-weight: bold;
  color: #333;
  margin: 0;
  text-align: right;
}

.invoice-number {
  font-size: 1.2rem;
  color: #666;
  text-align: right;
  margin-top: 5px;
}

.invoice-details {
  display: flex;
  justify-content: space-between;
  margin-bottom: 40px;
}

.customer-info h3 {
  color: #2196f3;
  margin-bottom: 10px;
}

.customer-name {
  font-weight: bold;
  font-size: 1.1rem;
  margin-bottom: 5px;
}

.invoice-meta {
  text-align: right;
}

.meta-row {
  margin-bottom: 8px;
}

.meta-label {
  font-weight: bold;
  margin-right: 10px;
}

.status-draft {
  color: #ff9800;
}
.status-sent {
  color: #2196f3;
}
.status-paid {
  color: #4caf50;
}
.status-overdue {
  color: #f44336;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 30px;
}

.items-table th {
  background: #f5f5f5;
  padding: 15px;
  text-align: left;
  font-weight: bold;
  border-bottom: 2px solid #ddd;
}

.items-table td {
  padding: 15px;
  border-bottom: 1px solid #eee;
}

.item-quantity,
.item-price,
.item-total {
  text-align: right;
}

.invoice-totals {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 40px;
}

.totals-section {
  min-width: 300px;
}

.total-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.total-final {
  border-top: 2px solid #ddd;
  font-weight: bold;
  font-size: 1.2rem;
  color: #2196f3;
  padding-top: 15px;
  margin-top: 10px;
}

.invoice-footer {
  border-top: 1px solid #eee;
  padding-top: 30px;
}

.notes-section,
.terms-section {
  margin-bottom: 20px;
}

.notes-section h4,
.terms-section h4 {
  color: #2196f3;
  margin-bottom: 10px;
}

.notes-section p,
.terms-section p {
  color: #666;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .invoice-header {
    flex-direction: column;
  }

  .invoice-title {
    margin-top: 20px;
  }

  .invoice-details {
    flex-direction: column;
  }

  .invoice-meta {
    text-align: left;
    margin-top: 20px;
  }

  .items-table {
    font-size: 0.8rem;
  }

  .items-table th,
  .items-table td {
    padding: 8px;
  }
}
</style>
