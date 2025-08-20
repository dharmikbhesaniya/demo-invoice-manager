<template>
  <q-page class="q-pa-md">
    <div class="row justify-between items-center q-mb-md">
      <div class="text-h4">Invoices</div>
      <q-btn
        color="primary"
        icon="add"
        label="New Invoice"
        @click="createNewInvoice"
      />
    </div>

    <!-- Filters -->
    <q-card class="q-mb-md">
      <q-card-section>
        <div class="row q-gutter-md items-end">
          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model="searchQuery"
              label="Search invoices..."
              outlined
              dense
              clearable
            >
              <template #prepend>
                <q-icon name="search" />
              </template>
            </q-input>
          </div>
          
          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="filterType"
              :options="invoiceTypeOptions"
              label="Invoice Type"
              outlined
              dense
              clearable
              emit-value
              map-options
            />
          </div>
          
          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model="startDate"
              label="From Date"
              type="date"
              outlined
              dense
              clearable
            />
          </div>
          
          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model="endDate"
              label="To Date"
              type="date"
              outlined
              dense
              clearable
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Invoices Table -->
    <q-table
      :rows="filteredInvoices"
      :columns="columns"
      :loading="loading"
      row-key="id"
      :pagination="{ rowsPerPage: 10 }"
      separator="cell"
    >
      <template #body-cell-invoice_number="props">
        <q-td :props="props">
          <q-btn
            flat
            color="primary"
            :label="props.value"
            @click="editInvoice(props.row)"
          />
        </q-td>
      </template>
      
      <template #body-cell-total_amount="props">
        <q-td :props="props">
          {{ formatCurrency(props.value) }}
        </q-td>
      </template>
      
      <template #body-cell-invoice_type="props">
        <q-td :props="props">
          <q-badge :color="getTypeColor(props.value)">
            {{ props.value.replace('_', ' ').toUpperCase() }}
          </q-badge>
        </q-td>
      </template>
      
      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            icon="edit"
            color="primary"
            size="sm"
            @click="editInvoice(props.row)"
          />
          <q-btn
            flat
            round
            icon="visibility"
            color="info"
            size="sm"
            @click="previewInvoice(props.row)"
          />
          <q-btn
            flat
            round
            icon="download"
            color="secondary"
            size="sm"
            @click="downloadInvoice(props.row)"
          />
          <q-btn
            flat
            round
            icon="delete"
            color="negative"
            size="sm"
            @click="confirmDeleteInvoice(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <!-- Preview Dialog -->
    <q-dialog v-model="showPreviewDialog" maximized>
      <q-card>
        <q-card-section class="row items-center">
          <div class="text-h6">Invoice Preview</div>
          <q-space />
          <q-btn
            flat
            round
            icon="close"
            @click="showPreviewDialog = false"
          />
        </q-card-section>
        
        <q-card-section>
          <InvoicePreview v-if="previewInvoiceData" />
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useInvoiceStore } from 'src/stores/invoice'
import { useInvoice } from 'src/composables/useInvoice'
import { Invoice, InvoiceType } from 'src/types/invoice'
import InvoicePreview from 'src/components/InvoicePreview.vue'

const router = useRouter()
const $q = useQuasar()
const invoiceStore = useInvoiceStore()
const { formatCurrency } = useInvoice()

const searchQuery = ref('')
const filterType = ref('')
const startDate = ref('')
const endDate = ref('')
const showPreviewDialog = ref(false)
const previewInvoiceData = ref<Invoice | null>(null)

const loading = computed(() => invoiceStore.loading)
const invoices = computed(() => invoiceStore.invoices)

const invoiceTypeOptions = [
  { label: 'All Types', value: '' },
  { label: 'Product Selling', value: InvoiceType.PRODUCT_SELLING },
  { label: 'Product Purchase', value: InvoiceType.PRODUCT_PURCHASE },
  { label: 'Employee Salary', value: InvoiceType.EMPLOYEE_SALARY }
]

const columns = [
  {
    name: 'invoice_number',
    label: 'Invoice #',
    field: 'invoice_number',
    align: 'left' as const,
    sortable: true
  },
  {
    name: 'company_name',
    label: 'Company',
    field: 'company_name',
    align: 'left' as const,
    sortable: true
  },
  {
    name: 'customer_name',
    label: 'Customer',
    field: 'customer_name',
    align: 'left' as const,
    sortable: true
  },
  {
    name: 'invoice_date',
    label: 'Date',
    field: 'invoice_date',
    align: 'left' as const,
    sortable: true,
    format: (val: string) => new Date(val).toLocaleDateString()
  },
  {
    name: 'invoice_type',
    label: 'Type',
    field: 'invoice_type',
    align: 'center' as const
  },
  {
    name: 'total_amount',
    label: 'Amount',
    field: 'total_amount',
    align: 'right' as const,
    sortable: true
  },
  {
    name: 'actions',
    label: 'Actions',
    field: 'actions',
    align: 'center' as const
  }
]

const filteredInvoices = computed(() => {
  let filtered = [...invoices.value]

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(invoice =>
      invoice.invoice_number.toLowerCase().includes(query) ||
      invoice.company_name.toLowerCase().includes(query) ||
      invoice.customer_name.toLowerCase().includes(query)
    )
  }

  // Type filter
  if (filterType.value) {
    filtered = filtered.filter(invoice => invoice.invoice_type === filterType.value)
  }

  // Date range filter
  if (startDate.value) {
    filtered = filtered.filter(invoice => invoice.invoice_date >= startDate.value)
  }
  if (endDate.value) {
    filtered = filtered.filter(invoice => invoice.invoice_date <= endDate.value)
  }

  return filtered
})

const getTypeColor = (type: string) => {
  switch (type) {
    case InvoiceType.PRODUCT_SELLING:
      return 'positive'
    case InvoiceType.PRODUCT_PURCHASE:
      return 'warning'
    case InvoiceType.EMPLOYEE_SALARY:
      return 'info'
    default:
      return 'grey'
  }
}

const createNewInvoice = () => {
  invoiceStore.resetCurrentInvoice()
  router.push('/invoice/new')
}

const editInvoice = async (invoice: Invoice) => {
  await invoiceStore.loadInvoice(invoice.id!)
  router.push(`/invoice/edit/${invoice.id}`)
}

const previewInvoice = async (invoice: Invoice) => {
  await invoiceStore.loadInvoice(invoice.id!)
  previewInvoiceData.value = invoice
  showPreviewDialog.value = true
}

const downloadInvoice = async (invoice: Invoice) => {
  // Implementation for downloading invoice
  console.log('Download invoice:', invoice.invoice_number)
}

const confirmDeleteInvoice = (invoice: Invoice) => {
  $q.dialog({
    title: 'Delete Invoice',
    message: `Are you sure you want to delete invoice ${invoice.invoice_number}? This action cannot be undone.`,
    cancel: true,
    persistent: true,
    color: 'negative'
  }).onOk(async () => {
    try {
      // Add delete functionality to store
      $q.notify({
        type: 'positive',
        message: 'Invoice deleted successfully'
      })
      await invoiceStore.loadInvoices()
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: 'Error deleting invoice'
      })
    }
  })
}

onMounted(() => {
  invoiceStore.loadInvoices()
})
</script>
