import type { Invoice } from '@/types/invoice';

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportInvoicesToCsv(invoices: Invoice[], filename = 'invoices-report.csv'): void {
  const headers = [
    'Invoice ID',
    'Client Name',
    'Client Email',
    'Client Address',
    'Status',
    'VAT Amount (USD)',
    'Total Amount (USD)',
    'Items Count',
    'Created At',
    'PDF URL',
  ];

  const rows = invoices.map((inv) => [
    inv.id || inv._id,
    inv.client?.name,
    inv.client?.email,
    inv.client?.address,
    inv.status,
    inv.vatAmount,
    inv.totalAmount,
    inv.items?.length ?? 0,
    inv.createdAt,
    inv.fileUrl ?? '',
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map((cell) => escapeCsvCell(cell)).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
