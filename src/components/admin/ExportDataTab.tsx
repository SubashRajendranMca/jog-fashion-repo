import { useState } from 'react';
import { Download, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { useBrand } from '../../context/BrandContext';
import { fetchSupabaseCustomers } from '../../lib/supabase';
import {
  exportCollectionsXlsx,
  exportCustomersAndEnquiriesXlsx,
  exportCustomersCsv,
  exportCustomersXlsx,
  exportEnquiriesXlsx,
  exportProductsXlsx,
  exportSafeEnquiriesCsv,
} from '../../lib/exports';
import type { CustomerRecord, VisitorEnquiry } from '../../types/brand';

interface ExportDataTabProps {
  enquiries: VisitorEnquiry[];
  cachedCustomers: CustomerRecord[];
}

export function ExportDataTab({ enquiries, cachedCustomers }: ExportDataTabProps) {
  const { state, supabaseConnected, isAdminAuthorized, showNotice } = useBrand();
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const fetchAllCustomersPaginated = async (): Promise<CustomerRecord[]> => {
    if (!supabaseConnected || !isAdminAuthorized) {
      return cachedCustomers;
    }
    const collected: CustomerRecord[] = [];
    const pageSize = 100;
    let page = 1;
    let total = Infinity;

    while (collected.length < total && page <= 50) {
      const res = await fetchSupabaseCustomers({ page, pageSize });
      if (res.customers.length === 0) break;
      collected.push(...res.customers);
      total = res.total;
      if (res.customers.length < pageSize) break;
      page += 1;
    }
    return collected;
  };

  const runExport = async (key: string, fn: () => Promise<void> | void, successLabel: string) => {
    setBusyKey(key);
    try {
      await fn();
      showNotice(successLabel);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Export failed.', 'error');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-[12.5px] text-ink-muted">
        Generate real ExcelJS <span className="font-mono text-ink">.xlsx</span> workbooks and safe CSV files. All exports exclude passwords, tokens, and internal secrets and sanitize formula characters.
      </p>

      <div className="jog-admin-card">
        <div className="jog-admin-kpi-stripe" />
        <div className="flex items-start gap-2.5 p-4">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
          <p className="text-xs leading-relaxed text-ink-muted">
            Formula-injection protection is active across every CSV and Excel export. When Supabase is connected, customer exports paginate automatically across all records using the protected <span className="font-mono text-ink">admin_list_customers</span> RPC.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Combined Workbook */}
        <article className="jog-admin-card flex flex-col justify-between">
          <div className="jog-admin-kpi-stripe" />
          <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between text-[11px] text-ink-muted">
              <span className="font-mono tracking-[0.06em]">MULTI-SHEET XLSX</span>
              <FileSpreadsheet className="h-3.5 w-3.5" />
            </div>
            <h3 className="mt-2 font-display text-[18px] text-ink">
              Customer Data &amp; Enquiries
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Combined workbook containing Registered Customers, Customer Enquiries ({enquiries.length}), and Enquiry Items worksheets.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void runExport(
                  'combined-xlsx',
                  async () => {
                    const allCustomers = await fetchAllCustomersPaginated();
                    await exportCustomersAndEnquiriesXlsx(allCustomers, enquiries);
                  },
                  'Downloaded Customer Data & Enquiries workbook (.xlsx).'
                )
              }
              className="jog-btn-primary inline-flex min-h-[36px] items-center gap-1.5 px-4 text-[12px] font-medium disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {busyKey === 'combined-xlsx' ? 'Generating...' : 'Download XLSX'}
            </button>
          </div>
          </div>
        </article>

        {/* Independent Customers Export */}
        <article className="jog-admin-card flex flex-col justify-between">
          <div className="jog-admin-kpi-stripe" />
          <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between text-[11px] text-ink-muted">
              <span className="font-mono tracking-[0.06em]">CUSTOMERS</span>
              <FileSpreadsheet className="h-3.5 w-3.5" />
            </div>
            <h3 className="mt-2 font-display text-[18px] text-ink">
              Registered Customers
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Independent export of registered customer emails, names, account statuses, registration dates, and last login timestamps.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void runExport(
                  'cust-xlsx',
                  async () => {
                    const allCustomers = await fetchAllCustomersPaginated();
                    await exportCustomersXlsx(allCustomers);
                  },
                  'Downloaded Registered Customers (.xlsx).'
                )
              }
              className="jog-btn-primary inline-flex min-h-[36px] items-center gap-1.5 px-4 text-[12px] font-medium disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {busyKey === 'cust-xlsx' ? 'Generating...' : 'Export XLSX'}
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void runExport(
                  'cust-csv',
                  async () => {
                    const allCustomers = await fetchAllCustomersPaginated();
                    exportCustomersCsv(allCustomers);
                  },
                  'Downloaded Registered Customers (.csv).'
                )
              }
              className="jog-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-4 text-[12px] font-medium disabled:opacity-50"
            >
              Export CSV
            </button>
          </div>
          </div>
        </article>

        {/* Independent Enquiries Export */}
        <article className="jog-admin-card flex flex-col justify-between">
          <div className="jog-admin-kpi-stripe" />
          <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between text-[11px] text-ink-muted">
              <span className="font-mono tracking-[0.06em]">ENQUIRIES</span>
              <FileSpreadsheet className="h-3.5 w-3.5" />
            </div>
            <h3 className="mt-2 font-display text-[18px] text-ink">
              Customer Enquiries ({enquiries.length})
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Independent export with enquiry references, mobile numbers, optional emails, statuses, messages, and related product items.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void runExport(
                  'enq-xlsx',
                  () => exportEnquiriesXlsx(enquiries),
                  'Downloaded Customer Enquiries (.xlsx).'
                )
              }
              className="jog-btn-primary inline-flex min-h-[36px] items-center gap-1.5 px-4 text-[12px] font-medium disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {busyKey === 'enq-xlsx' ? 'Generating...' : 'Export XLSX'}
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void runExport(
                  'enq-csv',
                  () => exportSafeEnquiriesCsv(enquiries),
                  'Downloaded Customer Enquiries (.csv).'
                )
              }
              className="jog-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-4 text-[12px] font-medium disabled:opacity-50"
            >
              Export CSV
            </button>
          </div>
          </div>
        </article>

        {/* Products & Collections */}
        <article className="jog-admin-card flex flex-col justify-between">
          <div className="jog-admin-kpi-stripe" />
          <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between text-[11px] text-ink-muted">
              <span className="font-mono tracking-[0.06em]">CATALOGUE</span>
              <FileSpreadsheet className="h-3.5 w-3.5" />
            </div>
            <h3 className="mt-2 font-display text-[18px] text-ink">
              Products &amp; Collections
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Export {state.products.length} products (visibility status, display order, assigned collections) and {state.collections.length} collections as independent ExcelJS workbooks.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void runExport(
                  'prod-xlsx',
                  () => exportProductsXlsx(state.products, state.collections),
                  'Downloaded Product Data (.xlsx).'
                )
              }
              className="jog-btn-primary inline-flex min-h-[36px] items-center gap-1.5 px-4 text-[12px] font-medium disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Products XLSX
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void runExport(
                  'col-xlsx',
                  () => exportCollectionsXlsx(state.collections, state.products),
                  'Downloaded Collection Data (.xlsx).'
                )
              }
              className="jog-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-4 text-[12px] font-medium disabled:opacity-50"
            >
              Collections XLSX
            </button>
          </div>
          </div>
        </article>
      </div>
    </div>
  );
}
