<template>
  <div class="invoice-list">
    <q-page padding>
      <!-- Header -->
      <div class="row items-center justify-between q-mb-lg">
        <div class="text-h4">Invoices</div>
        <q-btn
          color="primary"
          icon="add"
          label="New Invoice"
          @click="createNewInvoice"
          unelevated
          size="lg"
        />
      </div>

      <!-- Filters -->
      <q-card class="q-mb-lg">
        <q-card-section>
          <div class="row q-gutter-md items-end">
            <q-input
              v-model="searchQuery"
              label="Search invoices..."
              outlined
              clearable
              class="col-12 col-md-4"
            >
              <template v-slot:prepend>
                <q-icon name="search" />
              </template>
            </q-input>
            <q-select
              v-model="statusFilter"
              :options="statusOptions"
              label="Filter by Status"
              outlined
              clearable
              class="col-12 col-md-3"
            />
            <q-btn
              color="secondary"
              icon="refresh"
              label="Refresh"
              @click="refreshList"
              unelevated
            />
          </div>
        </q-card-section>
      </q-card>

      <!-- Invoice Cards -->
      <div v-if="filteredInvoices.length === 0" class="text-center q-py-xl">
        <q-icon name="description" size="4rem" color="grey-4" class="q-mb-md" />
        <div class="text-h6 text-grey-6">No invoices found</div>
        <div class="text-subtitle2 text-grey-6 q-mb-lg">
          Create your first invoice to get started
        </div>
        <q-btn
          color="primary"
          icon="add"
          label="Create Invoice"
          @click="createNewInvoice"
          unelevated
        />
      </div>

      <div v-else class="row q-gutter-md">
        <div
          v-for="invoice in paginatedInvoices"
          :key="invoice.id"
          class="col-12 col-md-6 col-lg-4"
        >
          <q-card class="invoice-card cursor-pointer" @click="editInvoice(invoice.id)">
            <q-card-section>
              <div class="row items-start justify-between">
                <div class="invoice-info">
                  <div class="invoice-number text-h6 text-primary">
                    {{ invoice.invoiceNumber }}
                  </div>
                  <div class="customer-name text-subtitle1">
                    {{ invoice.customerName }}
                  </div>
                  <div class="company-name text-caption text-grey-6">
                    {{ invoice.companyName }}
                  </div>
                </div>
                <q-badge
                  :color="getStatusColor(invoice.status)"
                  :label="invoice.status.toUpperCase()"
                />
              </div>
            </q-card-section>

            <q-card-section class="q-pt-none">
              <div class="row items-center justify-between">
                <div class="invoice-amount text-h6 text-weight-bold">
                  {{ formatCurrency(invoice.totalAmount) }}
                </div>
                <div class="invoice-date text-caption text-grey-6">
                  {{ formatDate(invoice.date) }}
                </div>
              </div>
            </q-card-section>

            <q-card-actions align="right">
              <q-btn
                flat
                icon="edit"
                label="Edit"
                color="primary"
                @click.stop="editInvoice(invoice.id)"
              />
              <q-btn
                flat
                icon="visibility"
                label="Preview"
                color="secondary"
                @click.stop="previewInvoice(invoice)"
              />
              <q-btn
                flat
                icon="download"
                label="PDF"
                color="positive"
                @click.stop="downloadInvoicePDF(invoice)"
              />
              <q-btn flat icon="delete" color="negative" @click.stop="deleteInvoice(invoice.id)" />
            </q-card-actions>
          </q-card>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="row justify-center q-mt-lg">
        <q-pagination v-model="currentPage" :max="totalPages" :max-pages="6" boundary-numbers />
      </div>
    </q-page>

    <!-- Preview Dialog -->
    <q-dialog v-model="showPreview" maximized>
      <q-card>
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">Invoice Preview</div>
          <q-space />
          <q-btn color="primary" icon="download" label="Download PDF" class="q-mr-sm" />
          <!-- @click="downloadInvoicePDF(previewInvoiceData)" -->
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-card-section style="height: calc(100vh - 80px)">
          <q-scroll-area style="height: 100%">
            <InvoicePreview v-if="previewInvoiceData" :invoice="previewInvoiceData" />
          </q-scroll-area>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { useInvoiceStore } from 'src/stores/invoiceStore';
// import { Invoice } from 'src/types/invoice';
import { generatePDF } from 'src/utils/pdfGenerator';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import InvoicePreview from './InvoicePreview.vue';

const router = useRouter();
const $q = useQuasar();
const invoiceStore = useInvoiceStore();

const searchQuery = ref('');
const statusFilter = ref('');
const currentPage = ref(1);
const itemsPerPage = 9;
const showPreview = ref(false);
const previewInvoiceData = ref<Invoice | null>(null);

const statusOptions = ['draft', 'sent', 'paid', 'overdue'];

const filteredInvoices = computed(() => {
  let invoices = [...invoiceStore.filteredInvoices];

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    invoices = invoices.filter(
      (invoice) =>
        invoice.invoiceNumber.toLowerCase().includes(query) ||
        invoice.customerName.toLowerCase().includes(query) ||
        invoice.companyName.toLowerCase().includes(query),
    );
  }

  if (statusFilter.value) {
    invoices = invoices.filter((invoice) => invoice.status === statusFilter.value);
  }

  return invoices;
});

const totalPages = computed(() => Math.ceil(filteredInvoices.value.length / itemsPerPage));

const paginatedInvoices = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return filteredInvoices.value.slice(start, end);
});

const createNewInvoice = () => {
  router.push('/invoices/new');
};

const editInvoice = (invoiceId: string) => {
  router.push(`/invoices/${invoiceId}`);
};

const previewInvoice = (invoice: Invoice) => {
  previewInvoiceData.value = invoice;
  showPreview.value = true;
  return invoice;
};

const downloadInvoicePDF = async (invoice: Invoice) => {
  try {
    // Create a temporary preview element
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.innerHTML = `<div class="invoice-preview"></div>`;
    document.body.appendChild(tempDiv);

    // Generate PDF
    await generatePDF(invoice, tempDiv.innerHTML);

    document.body.removeChild(tempDiv);

    $q.notify({
      type: 'positive',
      message: 'PDF downloaded successfully',
      position: 'top',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: 'Error downloading PDF',
      position: 'top',
    });
  }
};

const deleteInvoice = (invoiceId: string) => {
  $q.dialog({
    title: 'Confirm Delete',
    message: 'Are you sure you want to delete this invoice?',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    invoiceStore.deleteInvoice(invoiceId);
    $q.notify({
      type: 'positive',
      message: 'Invoice deleted successfully',
      position: 'top',
    });
  });
};

const refreshList = () => {
  searchQuery.value = '';
  statusFilter.value = '';
  currentPage.value = 1;
  $q.notify({
    type: 'info',
    message: 'List refreshed',
    position: 'top',
  });
};

const getStatusColor = (status: string): string => {
  const colors = {
    draft: 'orange',
    sent: 'blue',
    paid: 'green',
    overdue: 'red',
  };
  return colors[status as keyof typeof colors] || 'grey';
};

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
.invoice-card {
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.invoice-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.invoice-number {
  font-family: 'Courier New', monospace;
}

.invoice-amount {
  color: #2196f3;
}
</style>
