import { ref } from "vue";
import html2pdf from "html2pdf.js";
import { InvoiceTemplate } from "src/types/template";
import { Invoice } from "src/types/invoice";

export const usePdfGenerator = () => {
  const loading = ref(false);
  const error = ref<string | null>(null);

  const generatePdf = async (
    invoice: Invoice,
    template: InvoiceTemplate,
    download = true
  ): Promise<Blob | null> => {
    loading.value = true;
    error.value = null;

    try {
      // Render template with invoice data
      const renderedHtml = renderTemplate(template.htmlContent, invoice);

      // Create temporary element for PDF generation
      const element = document.createElement("div");
      element.innerHTML = renderedHtml;
      element.style.padding = "20px";

      // PDF generation options
      const options = {
        margin: 1,
        filename: `invoice-${invoice.invoiceNumber}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      };

      if (download) {
        // Generate and download PDF
        await html2pdf().set(options).from(element).save();
        return null;
      } else {
        // Return PDF as Blob
        const pdf = await html2pdf()
          .set(options)
          .from(element)
          .outputPdf("blob");
        return pdf;
      }
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to generate PDF";
      return null;
    } finally {
      loading.value = false;
    }
  };

  const renderTemplate = (template: string, invoice: Invoice): string => {
    let rendered = template;

    // Replace basic variables
    const variables = {
      "{{companyName}}": invoice.companyName,
      "{{invoiceNumber}}": invoice.invoiceNumber,
      "{{invoiceDate}}": invoice.invoiceDate.toLocaleDateString(),
      "{{customerName}}": invoice.customerName,
      "{{customerAddress}}": invoice.customerAddress || "",
      "{{customerEmail}}": invoice.customerEmail || "",
      "{{customerPhone}}": invoice.customerPhone || "",
      "{{subtotal}}": formatCurrency(invoice.subtotal, invoice.currency),
      "{{taxRate}}": `${invoice.taxRate}%`,
      "{{taxAmount}}": formatCurrency(invoice.taxAmount, invoice.currency),
      "{{totalAmount}}": formatCurrency(invoice.totalAmount, invoice.currency),
      "{{additionalNotes}}": invoice.additionalNotes || "",
      "{{termsAndConditions}}": invoice.termsAndConditions || "",
      "{{currency}}": invoice.currency,
      "{{dueDate}}": invoice.dueDate?.toLocaleDateString() || "",
      "{{paymentMethod}}": invoice.paymentMethod || "",
    };

    // Replace all variables
    Object.entries(variables).forEach(([key, value]) => {
      rendered = rendered.replace(new RegExp(key, "g"), value.toString());
    });

    // Handle items array
    rendered = renderItems(rendered, invoice.items, invoice.currency);

    return rendered;
  };

  const renderItems = (
    template: string,
    items: Invoice["items"],
    currency: string
  ): string => {
    const itemsRegex = /{{#items}}([\s\S]*?){{\/items}}/g;
    const match = itemsRegex.exec(template);

    if (!match) return template;

    const itemTemplate = match[1];
    let itemsHtml = "";

    items.forEach(
      (
        item: {
          name: string;
          quantity: { toString: () => string };
          price: number;
          total: number;
        },
        index: number
      ) => {
        let itemHtml = itemTemplate;
        if (itemHtml) {
          itemHtml = itemHtml.replace(/{{index}}/g, (index + 1).toString());
          itemHtml = itemHtml.replace(/{{name}}/g, item.name);
          itemHtml = itemHtml.replace(
            /{{quantity}}/g,
            item.quantity.toString()
          );
          itemHtml = itemHtml.replace(
            /{{price}}/g,
            formatCurrency(item.price, currency)
          );
          itemHtml = itemHtml.replace(
            /{{total}}/g,
            formatCurrency(item.total, currency)
          );
          itemsHtml += itemHtml;
        }
      }
    );

    return template.replace(itemsRegex, itemsHtml);
  };

  const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  return {
    loading,
    error,
    generatePdf,
  };
};
