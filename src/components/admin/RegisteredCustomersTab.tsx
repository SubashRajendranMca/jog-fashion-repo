import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { useBrand } from '../../context/BrandContext';
import { fetchSupabaseCustomers } from '../../lib/supabase';
import { exportCustomersCsv } from '../../lib/exports';
import { formatReadableDate } from '../../lib/storage';
import type { CustomerRecord } from '../../types/brand';

const PAGE_SIZE = 15;

interface RegisteredCustomersTabProps {
  onCustomersLoaded?: (customers: CustomerRecord[]) => void;
}

export function RegisteredCustomersTab({ onCustomersLoaded }: RegisteredCustomersTabProps) {
  const { supabaseConnected, isAdminAuthorized, showNotice } = useBrand();
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [suspendedCount, setSuspendedCount] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    if (!supabaseConnected || !isAdminAuthorized) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSupabaseCustomers({
        page,
        pageSize: PAGE_SIZE,
        search,
      });
      setCustomers(res.customers);
      setTotal(res.total);
      setActiveCount(res.activeCount);
      setPendingCount(res.pendingCount);
      setSuspendedCount(res.suspendedCount);
      onCustomersLoaded?.(res.customers);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch customers.';
      setError(msg);
      showNotice(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [supabaseConnected, isAdminAuthorized, page, search, onCustomersLoaded, showNotice]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const [exporting, setExporting] = useState(false);

  const handleExportAllMatchingCsv = async () => {
    if (!supabaseConnected || !isAdminAuthorized) {
      if (customers.length === 0) {
        showNotice('No customer rows available to export.', 'error');
        return;
      }
      exportCustomersCsv(customers);
      showNotice(`Exported ${customers.length} customer records to CSV.`);
      return;
    }

    setExporting(true);
    try {
      const collected: CustomerRecord[] = [];
      const exportPageSize = 100;
      let cursorPage = 1;
      let expectedTotal = Infinity;
      while (collected.length < expectedTotal && cursorPage <= 50) {
        const res = await fetchSupabaseCustomers({
          page: cursorPage,
          pageSize: exportPageSize,
          search,
        });
        if (res.customers.length === 0) break;
        collected.push(...res.customers);
        expectedTotal = res.total;
        if (res.customers.length < exportPageSize) break;
        cursorPage += 1;
      }
      if (collected.length === 0) {
        showNotice('No matching customer records to export.', 'error');
        return;
      }
      exportCustomersCsv(collected);
      showNotice(`Exported ${collected.length} customer records to CSV.`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Customer export failed.', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-[13px] text-ink-muted">
          Powered by server-side <span className="font-mono text-ink">admin_list_customers</span> RPC. Passwords, hashes, and tokens are never returned or exposed.
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadCustomers()}
            disabled={!supabaseConnected || !isAdminAuthorized || loading}
            className="jog-btn-secondary inline-flex min-h-[40px] items-center gap-2 px-4 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleExportAllMatchingCsv()}
            disabled={total === 0 || exporting}
            className="jog-btn-primary inline-flex min-h-[40px] items-center gap-2 px-4 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {!supabaseConnected && (
        <div className="jog-admin-card">
          <div className="jog-admin-kpi-stripe" />
          <div className="flex items-start gap-3 p-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
            <div>
              <h3 className="text-sm font-medium text-ink">
                Connect Supabase to load live registered customers
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                No fake customer accounts are shown in preview mode. Add{' '}
                <span className="font-mono text-ink">VITE_SUPABASE_URL</span> and{' '}
                <span className="font-mono text-ink">VITE_SUPABASE_ANON_KEY</span> in Settings → Secrets, ensure the{' '}
                <span className="font-mono text-ink">admin_list_customers</span> RPC exists, and sign in with an admin account to view real registrations.
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-[#a94442]/40 bg-[#faf2f1] px-4 py-3 text-xs text-[#692723]" role="alert">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Customers', value: total },
          { label: 'Active', value: activeCount },
          { label: 'Pending Confirmation', value: pendingCount },
          { label: 'Suspended', value: suspendedCount },
        ].map((stat) => (
          <div key={stat.label} className="jog-admin-card">
            <div className="jog-admin-kpi-stripe" />
            <div className="px-6 py-5">
              <p className="font-display text-[38px] leading-none font-normal tabular-nums text-ink">
                {stat.value}
              </p>
              <p className="mt-2 text-[13px] text-ink-muted">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search customer email..."
            className="h-10 w-full rounded-lg border border-line bg-paper pr-3 pl-9 text-[13px] text-ink focus:border-ink focus:outline-none"
          />
        </div>
        <p className="text-xs text-ink-muted">
          Showing page <span className="font-mono text-ink">{page}</span> of{' '}
          <span className="font-mono text-ink">{totalPages}</span>
        </p>
      </div>

      <div className="jog-admin-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <thead className="border-b border-line bg-canvas/60 text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Registered</th>
                <th className="px-5 py-3 font-medium">Last Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-ink-muted">
                    Loading customer directory...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-ink-muted">
                    {supabaseConnected
                      ? 'No customer accounts matched your search.'
                      : 'Connect Supabase and sign in as an admin to view registered customers.'}
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-canvas/40">
                    <td className="px-5 py-4 font-medium text-ink">{customer.email}</td>
                    <td className="px-5 py-4 text-ink-muted">{customer.fullName || '—'}</td>
                    <td className="px-5 py-4 text-ink">{customer.status}</td>
                    <td className="px-5 py-4 font-mono tabular-nums text-ink-muted">
                      {customer.createdAt ? formatReadableDate(customer.createdAt) : '—'}
                    </td>
                    <td className="px-5 py-4 font-mono tabular-nums text-ink-muted">
                      {customer.lastLoginAt ? formatReadableDate(customer.lastLoginAt) : 'Never'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 items-center gap-1 border border-line px-3 text-xs text-ink hover:border-ink disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 items-center gap-1 border border-line px-3 text-xs text-ink hover:border-ink disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
