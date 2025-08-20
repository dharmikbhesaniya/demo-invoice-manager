import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  // {
  //   path: "/",
  //   component: () => import("layouts/MainLayout.vue"),
  //   children: [{ path: "", component: () => import("pages/IndexPage.vue") }],
  // },
  {
    path: "/",
    name: "InvoiceDashboard",
    component: () => import("../pages/InvoiceDashboard.vue"),
    // redirect: "/invoices",
  },
  {
    path: "/invoices",
    name: "InvoiceList",
    component: () => import("../pages/InvoiceListPage.vue"),
  },
  {
    path: "/invoices/:id",
    name: "InvoiceEditor",
    component: () => import("../pages/InvoicePage.vue"),
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: "/:catchAll(.*)*",
    component: () => import("pages/ErrorNotFound.vue"),
  },
];

export default routes;
