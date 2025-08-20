<template>
  <div class="classic-template" :class="{ 'preview-mode': previewMode }">
    <div class="invoice-container">
      <!-- Header -->
      <div class="invoice-header">
        <table class="header-table">
          <tr>
            <td class="company-section">
              <h1>{{ invoice.companyName }}</h1>
              <div v-if="invoice.companyAddress">{{ invoice.companyAddress }}</div>
              <div v-if="invoice.companyPhone">Phone: {{ invoice.companyPhone }}</div>
              <div v-if="invoice.companyEmail">Email: {{ invoice.companyEmail }}</div>
            </td>
            <td class="invoice-section">
              <h2>INVOICE</h2>
              <table class="invoice-details-table">
                <tr>
                  <td><strong>Invoice #:</strong></td>
                  <td>{{ invoice.invoiceNumber }}</td>
                </tr>
                <tr>
                  <td><strong>Date:</strong></td>
                  <td>{{ formatDate(invoice.date) }}</td>
                </tr>
                <tr v-if="invoice.dueDate">
                  <td><strong>Due Date:</strong></td>
                  <td>{{ formatDate(invoice.dueDate) }}</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </div>

      <!-- Customer Info -->
      <div class="customer-section">
        <h3>Bill To:</h3>
        <div class="customer-details">
          <strong>{{ invoice.customerName }}</strong
          ><br />
          <span v-if="invoice.customerAddress">{{ invoice.customerAddress }}<br /></span>
          <span v-if="invoice.customerPhone">{{ invoice.customerPhone }}<br /></span>
          <span v-if="invoice.customerEmail">{{ invoice.customerEmail }}</span>
        </div>
      </div>

      <!-- Items -->
      <table class="items-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Qty</th>
            <th>Rate</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in invoice.items" :key="item.id">
            <td>
              <strong>{{ item.name }}</strong>
              <div v-if="item.description" class="item-desc">{{ item.description }}</div>
            </td>
            <td>{{ item.quantity }}</td>
            <td>{{ formatCurrency(item.unitPrice) }}</td>
            <td>{{ formatCurrency(item.total) }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Totals -->
      <div class="totals-container">
        <table class="totals-table">
          <tr>
            <td><strong>Subtotal:</strong></td>
            <td>{{ formatCurrency(invoice.subtotal) }}</td>
          </tr>
          <tr v-if="invoice.taxRate > 0">
            <td>
              <strong>Tax ({{ invoice.taxRate }}%):</strong>
            </td>
            <td>{{ formatCurrency(invoice.taxAmount) }}</td>
          </tr>
          <tr class="total-row">
            <td><strong>TOTAL:</strong></td>
            <td>
              <strong>{{ formatCurrency(invoice.totalAmount) }}</strong>
            </td>
          </tr>
        </table>
      </div>

      <!-- Footer -->
      <div class="invoice-footer">
        <div v-if="invoice.additionalNotes" class="notes">
          <h4>Notes:</h4>
          <p>{{ invoice.additionalNotes }}</p>
        </div>
        <div v-if="invoice.terms" class="terms">
          <h4>Terms:</h4>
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
.classic-template {
  background: white;
  color: #000;
  font-family: 'Times New Roman', serif;
}

.invoice-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px;
}

.header-table {
  width: 100%;
  margin-bottom: 30px;
}

.company-section h1 {
  font-size: 2rem;
  margin-bottom: 10px;
  color: #000;
}

.invoice-section {
  text-align: right;
  vertical-align: top;
}

.invoice-section h2 {
  font-size: 2rem;
  margin-bottom: 15px;
}

.invoice-details-table {
  border-collapse: collapse;
}

.invoice-details-table td {
  padding: 5px 10px;
  border: 1px solid #ccc;
}

.customer-section {
  margin-bottom: 30px;
  padding: 15px;
  border: 2px solid #000;
}

.customer-section h3 {
  margin-top: 0;
  margin-bottom: 10px;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
}

.items-table th,
.items-table td {
  padding: 10px;
  border: 1px solid #000;
  text-align: left;
}

.items-table th {
  background: #f0f0f0;
  font-weight: bold;
}

.items-table td:nth-child(2),
.items-table td:nth-child(3),
.items-table td:nth-child(4) {
  text-align: right;
}

.item-desc {
  font-size: 0.9rem;
  color: #666;
  font-style: italic;
}

.totals-container {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 30px;
}

.totals-table {
  border-collapse: collapse;
}

.totals-table td {
  padding: 8px 15px;
  border: 1px solid #000;
}

.total-row td {
  background: #f0f0f0;
  font-size: 1.1rem;
}

.invoice-footer {
  margin-top: 40px;
}

.notes,
.terms {
  margin-bottom: 20px;
}

.notes h4,
.terms h4 {
  margin-bottom: 5px;
}
</style>
