export const generatePDF = async (invoice: any, templateHtml: string): Promise<void> => {
  // Create a new window for PDF generation
  const printWindow = window.open('', '_blank', 'width=800,height=600');

  if (!printWindow) {
    throw new Error('Unable to open print window');
  }

  const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="utf-8">
          <title>Invoice ${invoice.invoiceNumber}</title>
          <style>
              body { 
                  margin: 0; 
                  padding: 20px; 
                  font-family: Arial, sans-serif; 
                  background: white;
              }
              @media print {
                  body { margin: 0; padding: 0; }
                  .no-print { display: none; }
              }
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
              .invoice-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 40px;
                padding-bottom: 20px;
                border-bottom: 3px solid #2196F3;
              }
              .company-name {
                font-size: 2.5rem;
                font-weight: bold;
                color: #2196F3;
                margin: 0 0 10px 0;
              }
              .company-address { color: #666; margin-bottom: 5px; }
              .company-contact { color: #666; font-size: 0.9rem; }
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
              .customer-info h3 { color: #2196F3; margin-bottom: 10px; }
              .customer-name {
                font-weight: bold;
                font-size: 1.1rem;
                margin-bottom: 5px;
              }
              .invoice-meta { text-align: right; }
              .meta-row { margin-bottom: 8px; }
              .meta-label { font-weight: bold; margin-right: 10px; }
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
              .item-quantity, .item-price, .item-total { text-align: right; }
              .invoice-totals {
                display: flex;
                justify-content: flex-end;
                margin-bottom: 40px;
              }
              .totals-section { min-width: 300px; }
              .total-row {
                display: flex;
                justify-content: space-between;
                padding: 8px 0;
              }
              .total-final {
                border-top: 2px solid #ddd;
                font-weight: bold;
                font-size: 1.2rem;
                color: #2196F3;
                padding-top: 15px;
                margin-top: 10px;
              }
              .invoice-footer {
                border-top: 1px solid #eee;
                padding-top: 30px;
              }
              .notes-section, .terms-section { margin-bottom: 20px; }
              .notes-section h4, .terms-section h4 {
                color: #2196F3;
                margin-bottom: 10px;
              }
              .notes-section p, .terms-section p {
                color: #666;
                line-height: 1.6;
              }
          </style>
      </head>
      <body>
          ${templateHtml}
          <div class="no-print" style="text-align: center; margin-top: 20px;">
              <button onclick="window.print()" style="padding: 10px 20px; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer;">Print PDF</button>
              <button onclick="window.close()" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Close</button>
          </div>
      </body>
      </html>
    `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
