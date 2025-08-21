import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  // {
  //   path: "/",
  //   component: () => import("layouts/MainLayout.vue"),
  //   children: [{ path: "", component: () => import("pages/IndexPage.vue") }],
  // },
  {
    path: "/",
    component: () => import("layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        component: () => import("pages/DashboardPage.vue"),
        name: "Dashboard",
      },
      {
        path: "/invoices",
        component: () => import("pages/InvoiceListPage.vue"),
        name: "InvoiceList",
      },
      {
        path: "/invoice/new",
        component: () => import("pages/InvoicePage.vue"),
        name: "NewInvoice",
      },
      {
        path: "/form",
        component: () => import("pages/CustomFormsPage.vue"),
        name: "CustomFormsPage",
      },
      {
        path: "/custom-forms/create",
        component: () =>
          import("components/custom-forms/CustomFormBuilder.vue"),
        name: "CreateCustomForms",
      },
      {
        path: "/invoice/edit/:id",
        component: () => import("components/InvoiceEditor.vue"),
        name: "EditInvoice",
      },
      {
        path: "/templates",
        component: () => import("pages/TemplatesPage.vue"),
        name: "Templates",
      },
    ],
  },

  {
    path: "/:catchAll(.*)*",
    component: () => import("pages/ErrorNotFound.vue"),
  },
];

export default routes;
