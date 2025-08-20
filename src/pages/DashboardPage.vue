<template>
  <q-page class="q-pa-md">
    <div class="text-h4 q-mb-md">Dashboard</div>

    <!-- Stats Cards -->
    <div class="row q-gutter-md q-mb-md">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <!-- <div class="text-h6 text-primary">{{ stats.totalInvoices }}</div> -->
            <div class="text-subtitle2">Total Invoices</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6 text-positive">
              <!-- {{ formatCurrency(stats.totalRevenue) }} -->
            </div>
            <div class="text-subtitle2">Total Revenue</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <!-- <div class="text-h6 text-warning">{{ stats.thisMonth }}</div> -->
            <div class="text-subtitle2">This Month</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <!-- <div class="text-h6 text-info">{{ stats.templates }}</div> -->
            <div class="text-subtitle2">Templates</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Recent Invoices -->
    <div class="row q-gutter-md">
      <div class="col-12 col-lg-8">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Recent Invoices</div>
            <!-- <q-table
              :rows="recentInvoices"
              :columns="recentColumns"
              :pagination="{ rowsPerPage: 5 }"
              row-key="id"
              flat
              hide-pagination
            >
              <template #body-cell-total_amount="props">
                <q-td :props="props">
                  {{ formatCurrency(props.value) }}
                </q-td>
              </template>
            </q-table> -->
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-lg-4">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Quick Actions</div>
            <!-- <div class="q-gutter-y-sm">
              <q-btn
                color="primary"
                label="Create Invoice"
                icon="add"
                @click="createInvoice"
                class="full-width"
              />
              <q-btn
                color="secondary"
                label="Upload Template"
                icon="upload"
                @click="uploadTemplate"
                class="full-width"
              />
              <q-btn
                color="info"
                label="View All Invoices"
                icon="list"
                @click="viewAllInvoices"
                class="full-width"
              />
            </div> -->
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { useInvoice } from "src/composables/useInvoice";
import { useInvoiceStore } from "src/stores/invoice";
import { useTemplateStore } from "src/stores/template";
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const invoiceStore = useInvoiceStore();
// const templateStore = useTemplateStore();
// const { formatCurrency } = useInvoice();

// const stats = computed(() => {
//   const invoices = invoiceStore.invoices;
//   const currentMonth = new Date().getMonth();
//   const currentYear = new Date().getFullYear();

//   return {
//     totalInvoices: invoices.length,
//     totalRevenue: invoices.reduce((sum, inv) => sum + inv.total_amount, 0),
//     thisMonth: invoices.filter((inv) => {
//       const invDate = new Date(inv.invoice_date);
//       return (
//         invDate.getMonth() === currentMonth &&
//         invDate.getFullYear() === currentYear
//       );
//     }).length,
//     templates: templateStore.templates.length,
//   };
// });

// const recentInvoices = computed(() => {
//   return [...invoiceStore.invoices]
//     .sort(
//       (a, b) =>
//         new Date(b.created_at || "").getTime() -
//         new Date(a.created_at || "").getTime()
//     )
//     .slice(0, 5);
// });

// const recentColumns = [
//   {
//     name: "invoice_number",
//     label: "Invoice #",
//     field: "invoice_number",
//     align: "left" as const,
//   },
//   {
//     name: "customer_name",
//     label: "Customer",
//     field: "customer_name",
//     align: "left" as const,
//   },
//   {
//     name: "invoice_date",
//     label: "Date",
//     field: "invoice_date",
//     align: "left" as const,
//     format: (val: string) => new Date(val).toLocaleDateString(),
//   },
//   {
//     name: "total_amount",
//     label: "Amount",
//     field: "total_amount",
//     align: "right" as const,
//   },
// ];

// const createInvoice = () => {
//   invoiceStore.resetCurrentInvoice();
//   router.push("/invoice/new");
// };

// const uploadTemplate = () => {
//   router.push("/templates");
// };

// const viewAllInvoices = () => {
//   router.push("/invoices");
// };

// onMounted(async () => {
//   await Promise.all([
//     invoiceStore.loadInvoices(),
//     templateStore.loadTemplates(),
//   ]);
// });
</script>
