<template>
  <div class="creative-template" :class="{ 'preview-mode': previewMode }">
    <div class="invoice-container">
      <!-- Header with gradient -->
      <div class="creative-header">
        <div class="company-section">
          <h1 class="company-name">{{ invoice.companyName }}</h1>
          <div class="company-details">
            <div v-if="invoice.companyAddress">📍 {{ invoice.companyAddress }}</div>
            <div v-if="invoice.companyPhone">📞 {{ invoice.companyPhone }}</div>
            <div v-if="invoice.companyEmail">📧 {{ invoice.companyEmail }}</div>
          </div>
        </div>
        <div class="invoice-badge">
          <div class="badge-content">
            <div class="invoice-label">INVOICE</div>
            <div class="invoice-number">#{{ invoice.invoiceNumber }}</div>
          </div>
        </div>
      </div>

      <!-- Info Cards -->
      <div class="info-cards">
        <div class="info-card customer-card">
          <div class="card-header">👤 Bill To</div>
          <div class="card-content">
            <div class="customer-name">{{ invoice.customerName }}</div>
            <div v-if="invoice.customerAddress">{{ invoice.customerAddress }}</div>
            <div v-if="invoice.customerPhone">{{ invoice.customerPhone }}</div>
            <div v-if="invoice.customerEmail">{{ invoice.customerEmail }}</div>
          </div>
        </div>
        <div class="info-card date-card">
          <div class="card-header">📅 Dates</div>
          <div class="card-content">
            <div><strong>Invoice Date:</strong> {{ formatDate(invoice.date) }}</div>
            <div v-if="invoice.dueDate">
              <strong>Due Date:</strong> {{ formatDate(invoice.dueDate) }}
            </div>
            <div class="status-badge" :class="`status-${invoice.status}`">
              {{ invoice.status.toUpperCase() }}
            </div>
          </div>
        </div>
      </div>

      <!-- Items with colorful design -->
      <div class="items-section">
        <div class="section-header">
          <span class="section-icon">🛍️</span>
          <span class="section-title">Items & Services</span>
        </div>
        <div class="items-container">
          <div v-for="item in invoice.items" :key="item.id" class="creative-item">
            <div class="item-main">
              <div class="item-name">{{ item.name }}</div>
              <div v-if="item.description" class="item-description">{{ item.description }}</div>
            </div>
            <div class="item-details">
              <span class="quantity">{{ item.quantity }}x</span>
              <span class="price">{{ formatCurrency(item.unitPrice) }}</span>
              <span class="total">{{ formatCurrency(item.total) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Creative Totals -->
      <div class="totals-section">
        <div class="totals-card">
          <div class="subtotal-row">
            <span>Subtotal</span>
            <span>{{ formatCurrency(invoice.subtotal) }}</span>
          </div>
          <div v-if="invoice.taxRate > 0" class="tax-row">
            <span>Tax ({{ invoice.taxRate }}%)</span>
            <span>{{ formatCurrency(invoice.taxAmount) }}</span>
          </div>
          <div class="total-row">
            <span>💰 Total Amount</span>
            <span>{{ formatCurrency(invoice.totalAmount) }}</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div v-if="invoice.additionalNotes || invoice.terms" class="creative-footer">
        <div v-if="invoice.additionalNotes" class="footer-section">
          <div class="footer-header">📝 Additional Notes</div>
          <div class="footer-content">{{ invoice.additionalNotes }}</div>
        </div>
        <div v-if="invoice.terms" class="footer-section">
          <div class="footer-header">📋 Terms & Conditions</div>
          <div class="footer-content">{{ invoice.terms }}</div>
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
.creative-template {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 20px;
}

.invoice-container {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  border-radius: 15px;
  padding: 40px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.creative-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 40px;
}

.company-name {
  font-size: 2.2rem;
  font-weight: bold;
  background: linear-gradient(45deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0 0 15px 0;
}

.company-details div {
  margin-bottom: 5px;
  color: #666;
}

.invoice-badge {
  background: linear-gradient(45deg, #667eea, #764ba2);
  border-radius: 15px;
  padding: 20px;
  color: white;
  text-align: center;
  min-width: 150px;
}

.invoice-label {
  font-size: 0.9rem;
  opacity: 0.9;
  margin-bottom: 5px;
}

.invoice-number {
  font-size: 1.3rem;
  font-weight: bold;
}

.info-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 40px;
}

.info-card {
  background: #f8f9ff;
  border-radius: 12px;
  padding: 20px;
  border-left: 4px solid #667eea;
}

.card-header {
  font-weight: bold;
  margin-bottom: 10px;
  color: #667eea;
  font-size: 0.95rem;
}

.customer-name {
  font-weight: bold;
  margin-bottom: 5px;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
  margin-top: 8px;
}

.status-draft {
  background: #fff3cd;
  color: #856404;
}
.status-sent {
  background: #d1ecf1;
  color: #0c5460;
}
.status-paid {
  background: #d4edda;
  color: #155724;
}
.status-overdue {
  background: #f8d7da;
  color: #721c24;
}

.items-section {
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.section-icon {
  font-size: 1.5rem;
  margin-right: 10px;
}

.section-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: #333;
}

.creative-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  margin-bottom: 10px;
  background: #f8f9ff;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.item-name {
  font-weight: bold;
  margin-bottom: 3px;
}

.item-description {
  font-size: 0.85rem;
  color: #666;
}

.item-details {
  display: flex;
  gap: 20px;
  align-items: center;
  font-weight: bold;
}

.totals-section {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 40px;
}

.totals-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  padding: 25px;
  min-width: 300px;
}

.subtotal-row,
.tax-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  opacity: 0.9;
}

.total-row {
  display: flex;
  justify-content: space-between;
  font-size: 1.3rem;
  font-weight: bold;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
}

.creative-footer {
  background: #f8f9ff;
  border-radius: 12px;
  padding: 25px;
}

.footer-section {
  margin-bottom: 20px;
}

.footer-section:last-child {
  margin-bottom: 0;
}

.footer-header {
  font-weight: bold;
  color: #667eea;
  margin-bottom: 8px;
}

.footer-content {
  color: #666;
  line-height: 1.6;
}
</style>
