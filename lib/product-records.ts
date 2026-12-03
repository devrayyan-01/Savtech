import type { products } from './catalog';

type ProductSlug = typeof products[number]['slug'];
type DashboardRecords = {
  title: string;
  columns: [string, string, string];
  rows: [string, string, string][];
};

// Content for the interactive portfolio, independent of production accounts.
export const productRecords: Record<ProductSlug, DashboardRecords> = {
  trivio: {
    title: 'Release board',
    columns: ['Task', 'Owner', 'Status'],
    rows: [
      ['Checkout · mobile spacing', 'Mira Chen', 'In review'],
      ['Receipt email · revision 3', 'Eli Brooks', 'Changes requested'],
      ['Account settings · QA', 'Noor Ali', 'In progress'],
      ['Search filters · keyboard flow', 'Iris Park', 'Approved'],
    ],
  },
  'sav-live': {
    title: 'Support inbox',
    columns: ['Conversation', 'Queue', 'Latest update'],
    rows: [
      ['#1842 · Change delivery address', 'Orders', '09:42 · Agent replied'],
      ['#1841 · Exchange a size', 'Returns', '09:38 · Awaiting visitor'],
      ['#1839 · Invoice for order 4726', 'Billing', '09:31 · Resolved'],
      ['#1837 · Stock availability', 'Sales', '09:24 · Assigned'],
    ],
  },
  erp: {
    title: 'Accounts ledger',
    columns: ['Document', 'Account', 'Amount'],
    rows: [
      ['SINV-0148 · Sales invoice', 'Receivables', 'Rs 7,490'],
      ['PINV-0063 · Purchase invoice', 'Payables', 'Rs 45,500'],
      ['PAY-0081 · Receipt', 'Bank received', 'Rs 3,500'],
      ['PAY-0079 · Supplier payment', 'Bank paid', 'Rs 12,000'],
    ],
  },
  vision: {
    title: 'Frame inspector',
    columns: ['Annotation', 'Pixel bounds (x, y)', 'Input score'],
    rows: [
      ['Mobile phone', '(254, 63) – (522, 618)', '0.90'],
      ['Wallet', '(671, 182) – (1066, 519)', '0.90'],
    ],
  },
};
