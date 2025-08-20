export const generateInvoiceNumber = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const timestamp = Date.now().toString().slice(-6);

  return `INV-${year}${month}${day}-${timestamp}`;
};

export const generateSequentialInvoiceNumber = async (
  lastNumber?: string
): Promise<string> => {
  // Extract sequence number from last invoice number
  const currentYear = new Date().getFullYear();
  let sequence = 1;

  if (lastNumber) {
    const match = lastNumber.match(/INV-\d{4}-(\d+)/);
    if (match) {
      sequence = parseInt(match[1] as string) + 1;
    }
  }

  return `INV-${currentYear}-${String(sequence).padStart(4, "0")}`;
};
