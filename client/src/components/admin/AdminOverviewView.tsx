import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  Bell,
  Clock,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { apiRequest } from '@/services/api';
import { formatLkr } from '@/utils/currency';

export type AdminSectionId =
  | 'overview'
  | 'products'
  | 'size-matrix'
  | 'orders'
  | 'returns'
  | 'promotions'
  | 'analytics';

interface AdminOverviewViewProps {
  onNavigate: (section: AdminSectionId) => void;
}

const RECENT_ORDERS = [
  {
    id: '#SH-90412',
    customer: 'Marcus Vance',
    items: '2 Pairs • Express Next-Day',
    total: 'Rs. 126,000',
    status: 'Ready to Pack',
    tone: 'orange' as const,
  },
  {
    id: '#SH-90411',
    customer: 'Nimal Perera',
    items: '1 Pair • Standard Archive',
    total: 'Rs. 54,000',
    status: 'In Transit',
    tone: 'blue' as const,
  },
  {
    id: '#SH-90410',
    customer: 'Elena Rostova',
    items: '1 Pair • Standard Archive',
    total: 'Rs. 58,500',
    status: 'Delivered',
    tone: 'green' as const,
  },
  {
    id: '#SH-90409',
    customer: 'David Kim',
    items: '2 Pairs • Express Next-Day',
    total: 'Rs. 108,000',
    status: 'Ready to Pack',
    tone: 'orange' as const,
  },
];

export default function AdminOverviewView({
  onNavigate,
}: AdminOverviewViewProps) {
  const [recentOrders, setRecentOrders] = useState(RECENT_ORDERS);
  const [kpis, setKpis] = useState({
    revenue: 12480,
    ordersToPack: 14,
    pendingRmas: 11,
    dropSignups: 420,
  });

  useEffect(() => {
    apiRequest<{
      kpis: {
        revenue: number;
        ordersToPack: number;
        pendingRmas: number;
        dropSignups: number;
      };
      recentOrders: typeof RECENT_ORDERS;
    }>('/admin/overview')
      .then((data) => {
        setKpis(data.kpis);
        if (data.recentOrders.length > 0) {
          setRecentOrders(data.recentOrders);
        }
      })
      .catch(() => {
        // Keep fallback values if API server is offline
      });
  }, []);

  return (
    <>
      {/* Obsidian Executive Command Header */}
      <div className="relative overflow-hidden bg-[#09090B] px-6 py-7 text-white">
        <div className="pointer-events-none absolute -top-24 right-12 h-64 w-64 rounded-full bg-[#F04E2A]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-[#F04E2A] uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <span>COMMAND CENTER // LIVE OPERATIONS</span>
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white uppercase sm:text-3xl">
              Executive Store Overview
            </h1>
            <p className="mt-1 text-xs text-neutral-400">
              Real-time storefront revenue, warehouse dispatch queue, and size
              stockout telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Fulfillment Queue</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F04E2A] px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-lg shadow-[#F04E2A]/30 transition-all hover:bg-[#D94120]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add New Footwear</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 space-y-6 p-6">
        {/* 4 Elevated KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Revenue */}
          <div className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] transition-all hover:-translate-y-0.5 hover:border-neutral-300">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                TODAY&apos;S REVENUE
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDECE7] text-[#F04E2A]">
                <Banknote className="h-4 w-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight text-neutral-950">
              {formatLkr(kpis.revenue)}
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
              <TrendingUp className="h-3 w-3" />
              <span>+18.4% vs yesterday</span>
            </div>
          </div>

          {/* Orders to Pack */}
          <div className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] transition-all hover:-translate-y-0.5 hover:border-neutral-300">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                ORDERS TO PACK
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900">
                <Package className="h-4 w-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight text-neutral-950">
              {kpis.ordersToPack}{' '}
              <span className="text-sm font-medium text-neutral-400">
                Orders
              </span>
            </p>
            <p className="mt-2.5 text-[11px] font-semibold text-neutral-500">
              3 Express Next-Day priority
            </p>
          </div>

          {/* Pending RMAs */}
          <div className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] transition-all hover:-translate-y-0.5 hover:border-neutral-300">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                PENDING RMAs
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ArrowLeftRight className="h-4 w-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight text-neutral-950">
              {kpis.pendingRmas}{' '}
              <span className="text-sm font-medium text-neutral-400">
                Requests
              </span>
            </p>
            <p className="mt-2.5 text-[11px] font-semibold text-amber-600">
              8 pairs reserved for exchange
            </p>
          </div>

          {/* Active Drop Signups */}
          <div className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] transition-all hover:-translate-y-0.5 hover:border-neutral-300">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                ACTIVE DROP SIGNUPS
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Bell className="h-4 w-4" strokeWidth={2} />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight text-neutral-950">
              {kpis.dropSignups}
            </p>
            <p className="mt-2.5 text-[11px] font-semibold text-neutral-500">
              Velocity X Midnight • 02d left
            </p>
          </div>
        </div>

        {/* 2-Column Operations Grid */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Recent Storefront Orders (Obsidian-Capped Card) */}
          <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] xl:col-span-7">
            <div className="flex items-center justify-between bg-[#09090B] px-6 py-4 text-white">
              <div>
                <h2 className="font-display text-sm font-bold tracking-wide text-white uppercase">
                  Recent Storefront Orders
                </h2>
                <p className="mt-0.5 text-[11px] text-neutral-400">
                  Latest checkouts awaiting warehouse pick or courier handoff
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#F04E2A] hover:border-[#F04E2A]"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="divide-y divide-neutral-100">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-neutral-50/80 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-neutral-950">
                        {order.id}
                      </span>
                      <span className="text-xs font-bold text-neutral-800">
                        {order.customer}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      {order.items}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-neutral-950">
                      {order.total}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        order.tone === 'orange'
                          ? 'bg-[#FDECE7] text-[#F04E2A]'
                          : order.tone === 'blue'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {order.status}
                    </span>

                    <button
                      type="button"
                      onClick={() => onNavigate('orders')}
                      className="rounded-lg bg-[#09090B] px-3.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#F04E2A]"
                    >
                      Fulfill
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Operational Alerts & Quick Links */}
          <section className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] xl:col-span-5">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <div>
                <h2 className="font-display text-sm font-bold tracking-wide text-neutral-950 uppercase">
                  Operational Alerts
                </h2>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Priority stockout, fit telemetry, and drop notifications
                </p>
              </div>
              <span className="rounded-full bg-[#FDECE7] px-2.5 py-0.5 text-[10px] font-bold text-[#F04E2A]">
                3 Active
              </span>
            </div>

            <div className="mt-5 space-y-3.5">
              <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-neutral-950">
                      Critical Stockout — US 10 &amp; US 9.5
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-600">
                      Apex Runner V2 (US 10) has 84 active waitlist alerts.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('size-matrix')}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#F04E2A] hover:underline"
                    >
                      <span>Open Size Matrix</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                    <ArrowLeftRight className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-neutral-950">
                      11 RMA Requests Awaiting Approval
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-600">
                      Includes #RMA-402 (Nimal Perera — US 9.5 → US 10).
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('returns')}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-neutral-900 hover:text-[#F04E2A]"
                    >
                      <span>Review RMA Queue</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200/80 bg-[#F7F7F8] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#09090B] text-white">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-neutral-950">
                      Upcoming Drop: Velocity X Midnight
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-600">
                      Launches in 02d : 14h : 30m • 1,500 pairs allocated.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('promotions')}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-neutral-900 hover:text-[#F04E2A]"
                    >
                      <span>Manage Drop Campaign</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
