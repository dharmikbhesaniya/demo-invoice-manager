<template>
  <q-page class="invoice-dashboard">
    <div class="dashboard-header q-pa-lg bg-primary text-white">
      <div class="row items-center justify-between">
        <div>
          <h4 class="text-h4 q-ma-none">Invoice Dashboard</h4>
          <p class="text-body1 q-ma-none q-mt-xs opacity-70">
            Manage your invoices and track payments
          </p>
        </div>
        <q-btn
          color="white"
          text-color="primary"
          icon="add"
          label="New Invoice"
          size="lg"
          @click="createNewInvoice()"
        />
      </div>
    </div>

    <div class="dashboard-content q-pa-lg">
      <!-- Statistics Cards -->
      <div class="row q-gutter-lg q-mb-xl">
        <div class="col-md-2 col-6">
          <q-card class="stat-card">
            <q-card-section class="text-center">
              <q-icon name="description" size="2rem" color="primary" />
              <div class="text-h4 text-weight-bold q-mt-sm">
                {{ totalInvoices }}
              </div>
              <div class="text-caption text-grey-6">Total Invoices</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-md-2 col-6">
          <q-card class="stat-card">
            <q-card-section class="text-center">
              <q-icon name="attach_money" size="2rem" color="positive" />
              <div class="text-h4 text-weight-bold q-mt-sm">
                {{ formatCurrency(totalRevenue) }}
              </div>
              <div class="text-caption text-grey-6">Total Revenue</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-md-2 col-6">
          <q-card class="stat-card">
            <q-card-section class="text-center">
              <q-icon name="schedule" size="2rem" color="orange" />
              <div class="text-h4 text-weight-bold q-mt-sm">
                {{ pendingInvoices }}
              </div>
              <div class="text-caption text-grey-6">Pending</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-md-2 col-6">
          <q-card class="stat-card">
            <q-card-section class="text-center">
              <q-icon name="check_circle" size="2rem" color="positive" />
              <div class="text-h4 text-weight-bold q-mt-sm">
                {{ paidInvoices }}
              </div>
              <div class="text-caption text-grey-6">Paid</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-md-2 col-6">
          <q-card class="stat-card">
            <q-card-section class="text-center">
              <q-icon name="warning" size="2rem" color="negative" />
              <div class="text-h4 text-weight-bold q-mt-sm">
                {{ overdueInvoices }}
              </div>
              <div class="text-caption text-grey-6">Overdue</div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Recent Invoices -->
      <div class="row q-gutter-lg">
        <div class="col-md-8 col-12">
          <q-card>
            <q-card-section>
              <div class="flex items-center justify-between q-mb-md">
                <h6 class="text-h6 q-ma-none">Recent Invoices</h6>
                <q-btn
                  flat
                  color="primary"
                  label="View All"
                  @click="$router.push('/invoices')"
                />
              </div>

              <q-table
                :rows="recentInvoices"
                :columns="invoiceColumns"
                row-key="id"
                :pagination="{ rowsPerPage: 5 }"
                flat
                bordered
              >
                <template #body-cell-status="props">
                  <q-td :props="props">
                    <q-chip
                      :color="getStatusColor(props.value)"
                      text-color="white"
                      size="sm"
                    >
                      {{ getStatusLabel(props.value) }}
                    </q-chip>
                  </q-td>
                </template>

                <template #body-cell-totalAmount="props">
                  <q-td :props="props">
                    {{ formatCurrency(props.value, props.row.currency) }}
                  </q-td>
                </template>

                <template #body-cell-actions="props">
                  <q-td :props="props">
                    <q-btn-group flat>
                      <q-btn
                        icon="visibility"
                        size="sm"
                        flat
                        @click="viewInvoice(props.row.id)"
                      />
                      <q-btn
                        icon="edit"
                        size="sm"
                        flat
                        @click="editInvoice(props.row.id)"
                      />
                      <q-btn
                        icon="download"
                        size="sm"
                        flat
                        @click="downloadInvoice(props.row)"
                      />
                    </q-btn-group>
                  </q-td>
                </template>
              </q-table>
            </q-card-section>
          </q-card>
        </div>

        <!-- Quick Actions -->
        <div class="col-md-4 col-12">
          <q-card>
            <q-card-section>
              <h6 class="text-h6 q-ma-none q-mb-md">Quick Actions</h6>

              <div class="q-gutter-sm">
                <q-btn
                  color="primary"
                  icon="add_circle"
                  label="Create Product Invoice"
                  class="full-width"
                  @click="createNewInvoice('product_selling' as InvoiceType)"
                />

                <q-btn
                  color="secondary"
                  icon="shopping_cart"
                  label="Create Purchase Invoice"
                  class="full-width"
                  @click="createNewInvoice('product_purchase' as InvoiceType)"
                />

                <q-btn
                  color="orange"
                  icon="person"
                  label="Create Salary Invoice"
                  class="full-width"
                  @click="createNewInvoice('employee_salary' as InvoiceType)"
                />

                <q-separator class="q-my-md" />

                <q-btn
                  flat
                  color="grey-7"
                  icon="upload"
                  label="Upload Template"
                  class="full-width"
                  @click="showTemplateUploader = true"
                />

                <q-btn
                  flat
                  color="grey-7"
                  icon="settings"
                  label="Manage Templates"
                  class="full-width"
                  @click="$router.push('/templates')"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>

    <!-- Template Uploader Dialog -->
    <template-uploader
      v-model="showTemplateUploader"
      @uploaded="onTemplateUploaded"
    />
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import TemplateUploader from "../components/TemplateUploader.vue";
import { useInvoice } from "../composables/useInvoice";
import { usePdfGenerator } from "../composables/usePdfGenerator";
import { useInvoiceStore } from "../stores/invoice";
import type { Invoice, InvoiceType } from "../types/invoice";
import type { InvoiceTemplate } from "../types/template";

const router = useRouter();
const invoiceStore = useInvoiceStore();
const { loadInvoices } = useInvoice();
const { generatePdf } = usePdfGenerator();

// State
const showTemplateUploader = ref(false);

// Computed
const totalInvoices = computed(() => invoiceStore.invoices.length);
const totalRevenue = computed(() => invoiceStore.totalRevenue);
const pendingInvoices = computed(
  () => invoiceStore.invoices.filter((inv) => inv.status === "sent").length
);
const paidInvoices = computed(
  () => invoiceStore.invoices.filter((inv) => inv.status === "paid").length
);
const overdueInvoices = computed(
  () => invoiceStore.invoices.filter((inv) => inv.status === "overdue").length
);

const recentInvoices = computed(() =>
  invoiceStore.invoices
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 10)
);

// Table configuration
const invoiceColumns = [
  {
    name: "invoiceNumber",
    label: "Invoice #",
    align: "left" as const,
    field: "invoiceNumber",
    sortable: true,
  },
  {
    name: "customerName",
    label: "Customer",
    align: "left" as const,
    field: "customerName",
    sortable: true,
  },
  {
    name: "invoiceDate",
    label: "Date",
    align: "left" as const,
    field: (row: Invoice) => new Date(row.invoiceDate).toLocaleDateString(),
    sortable: true,
  },
  {
    name: "totalAmount",
    label: "Amount",
    align: "right" as const,
    field: "totalAmount",
    sortable: true,
  },
  {
    name: "status",
    label: "Status",
    align: "center" as const,
    field: "status",
    sortable: true,
  },
  {
    name: "actions",
    label: "Actions",
    align: "center" as const,
    field: "",
  },
];

// Methods
const createNewInvoice = (type?: InvoiceType) => {
  const newInvoice = invoiceStore.createNewInvoice(
    type || ("product_selling" as InvoiceType)
  );
  router.push("/invoices/new");
};

const viewInvoice = (invoiceId: string) => {
  router.push(`/invoices/${invoiceId}`);
};

const editInvoice = (invoiceId: string) => {
  router.push(`/invoices/${invoiceId}/edit`);
};

const downloadInvoice = async (invoice: Invoice) => {
  // This would need the template - you'd need to fetch it
  // For now, just show a message
  console.log("Download invoice:", invoice);
};

const getStatusColor = (status: string): string => {
  const colors = {
    draft: "grey",
    sent: "orange",
    paid: "positive",
    overdue: "negative",
    cancelled: "grey",
  };
  return colors[status as keyof typeof colors] || "grey";
};

const getStatusLabel = (status: string): string => {
  const labels = {
    draft: "Draft",
    sent: "Sent",
    paid: "Paid",
    overdue: "Overdue",
    cancelled: "Cancelled",
  };
  return labels[status as keyof typeof labels] || status;
};

const formatCurrency = (amount: number, currency = "USD"): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
};

const onTemplateUploaded = (template: InvoiceTemplate) => {
  showTemplateUploader.value = false;
  // Show success message
  console.log("Template uploaded:", template);
};

// Initialize
onMounted(() => {
  loadInvoices();
});
</script>

<style scoped>
.invoice-dashboard {
  min-height: 100vh;
}

.dashboard-header {
  background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
}

.stat-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-card .q-card-section {
  padding: 24px 16px;
}

.dashboard-content {
  background: #f8f9fa;
  min-height: calc(100vh - 140px);
}
</style>
