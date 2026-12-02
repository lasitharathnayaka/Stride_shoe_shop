import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Bell, Check, Clock, ListFilter, Tag, Zap } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface PromoRow {
  id: string;
  code: string;
  rule: string;
  appliesTo: string;
  redemptionsText: string;
  progressPercent: number;
  expiryDate: string;
  active: boolean;
}

const INITIAL_PROMOS: PromoRow[] = [
  {
    id: 'promo-1',
    code: 'RUN20',
    rule: '20% Off Running Shoes',
    appliesTo: "Men's Running",
    redemptionsText: '214 / 500 used',
    progressPercent: 43,
    expiryDate: 'Oct 31, 2026',
    active: true,
  },
  {
    id: 'promo-2',
    code: 'PAIR2SAVE',
    rule: 'Buy 2 Pairs, Get Rs. 9,000 Off',
    appliesTo: 'All Footwear',
    redemptionsText: '89 used',
    progressPercent: 18,
    expiryDate: 'Nov 15, 2026',
    active: true,
  },
  {
    id: 'promo-3',
    code: 'FIRSTSTEP15',
    rule: 'Rs. 4,500 Off First Order',
    appliesTo: 'New Customers',
    redemptionsText: '412 used',
    progressPercent: 82,
    expiryDate: 'Dec 31, 2026',
    active: true,
  },
];

export default function AdminPromotionsView() {
  const [limitOnePerCustomer, setLimitOnePerCustomer] = useState(true);
  const [promos, setPromos] = useState<PromoRow[]>(INITIAL_PROMOS);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>(
    'all'
  );
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newRule, setNewRule] = useState('');
  const [newAppliesTo, setNewAppliesTo] = useState('All Footwear');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    apiRequest<PromoRow[]>('/promos')
      .then((data) => {
        if (data.length > 0) setPromos(data);
      })
      .catch(() => {
        // Keep fallback promos if API server is offline
      });
  }, []);

  const visiblePromos = useMemo(() => {
    return promos.filter((p) => {
      if (statusFilter === 'active') return p.active;
      if (statusFilter === 'inactive') return !p.active;
      return true;
    });
  }, [promos, statusFilter]);

  const togglePromoStatus = async (id: string) => {
    setPromos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
    try {
      await apiRequest(`/promos/${id}/toggle`, { method: 'PATCH' });
    } catch {
      // optimistic UI fallback
    }
  };

  const handleCreatePromo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = newCode.trim().toUpperCase();
    if (!cleaned || !newRule.trim()) return;

    try {
      const created = await apiRequest<PromoRow>('/promos', {
        method: 'POST',
        body: JSON.stringify({
          code: cleaned,
          rule: newRule.trim(),
          appliesTo: newAppliesTo,
        }),
      });
      setPromos((prev) => [created, ...prev]);
    } catch {
      const created: PromoRow = {
        id: `promo-${Date.now()}`,
        code: cleaned,
        rule: newRule.trim(),
        appliesTo: newAppliesTo,
        redemptionsText: '0 used',
        progressPercent: 2,
        expiryDate: 'Jan 31, 2027',
        active: true,
      };
      setPromos((prev) => [created, ...prev]);
    }

    setNewCode('');
    setNewRule('');
    setShowCreateForm(false);
    showToast(`Promo code ${cleaned} created and activated.`);
  };

  return (
    <>
      {/* Obsidian Promotions & Drops Header */}
      <div className="relative overflow-hidden bg-[#09090B] px-6 py-7 text-white">
        <div className="pointer-events-none absolute -top-24 right-12 h-64 w-64 rounded-full bg-[#F04E2A]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#F04E2A] uppercase">
              GROWTH ENGINE // RELEASES &amp; CAMPAIGNS
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white uppercase sm:text-3xl">
              Promotions &amp; Drop Campaigns
            </h1>
            <p className="mt-1 max-w-lg text-xs text-neutral-400">
              Manage limited-edition sneaker releases, global drop countdowns,
              and high-conversion promo codes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                showToast('Sneaker Drop scheduler opened for Q4 releases.')
              }
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <Zap className="h-3.5 w-3.5 text-[#F04E2A]" />
              <span>Schedule Drop</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F04E2A] px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-lg shadow-[#F04E2A]/30 transition-all hover:bg-[#D94120]"
            >
              <Tag className="h-3.5 w-3.5" />
              <span>+ Create Promo Code</span>
            </button>
          </div>
        </div>

        {toast && (
          <div className="relative z-10 mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200">
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 space-y-6 p-6">
        {/* Inline Quick-Create Promo Form */}
        {showCreateForm && (
          <form
            onSubmit={handleCreatePromo}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] sm:grid-cols-4"
          >
            <input
              type="text"
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="Code (e.g. STRIDE25)"
              aria-label="Promo code"
              className="rounded-xl border border-neutral-200 bg-[#F7F7F8] px-3.5 py-2.5 font-mono text-xs font-bold uppercase focus:border-[#F04E2A] focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              required
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              placeholder="Discount rule (e.g. 25% Off Carbon)"
              aria-label="Discount rule"
              className="rounded-xl border border-neutral-200 bg-[#F7F7F8] px-3.5 py-2.5 text-xs focus:border-[#F04E2A] focus:bg-white focus:outline-none"
            />
            <select
              value={newAppliesTo}
              onChange={(e) => setNewAppliesTo(e.target.value)}
              aria-label="Applies to"
              className="rounded-xl border border-neutral-200 bg-[#F7F7F8] px-3.5 py-2.5 text-xs font-semibold focus:border-[#F04E2A] focus:bg-white focus:outline-none"
            >
              <option>All Footwear</option>
              <option>Men&apos;s Running</option>
              <option>New Customers</option>
            </select>
            <button
              type="submit"
              className="rounded-xl bg-[#09090B] px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#F04E2A]"
            >
              Save Promo Code
            </button>
          </form>
        )}

        {/* Featured Upcoming Drop Card */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)]">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Left Sneaker Visual */}
            <div className="relative overflow-hidden rounded-2xl bg-[#EAEAEF] lg:col-span-4">
              <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#09090B]/90 px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-md">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F04E2A]" />
                FEATURED DROP
              </span>

              <img
                src="/images/prod-kinetic.jpg"
                alt="Velocity X Carbon Midnight Edition"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            {/* Right Drop Details */}
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-bold tracking-[0.16em] text-[#F04E2A] uppercase">
                  UPCOMING RELEASE // LIMITED ARCHIVE
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-1.5 text-[11px] text-neutral-300">
                  <Clock className="h-3.5 w-3.5 text-[#F04E2A]" />
                  <span>Drops in</span>
                  <strong className="font-mono font-bold text-white">
                    02d : 14h : 30m
                  </strong>
                </span>
              </div>

              <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight text-neutral-950 uppercase sm:text-2xl">
                Velocity X Carbon — Midnight Edition
              </h2>

              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-neutral-500">
                Engineered with a full-length carbon fiber plate and
                supercritical nitrogen-infused foam. Strictly limited to 1,500
                pairs worldwide.
              </p>

              {/* Security Control & Demand Metric */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border border-neutral-200/70 bg-[#F7F7F8] px-4 py-3.5">
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                      BOT PROTECTION
                    </p>
                    <p className="mt-1 text-xs font-bold text-neutral-950">
                      Limit 1 Pair Per Customer
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={limitOnePerCustomer}
                    aria-label="Limit 1 Pair Per Customer"
                    onClick={() => setLimitOnePerCustomer((prev) => !prev)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      limitOnePerCustomer ? 'bg-[#F04E2A]' : 'bg-neutral-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        limitOnePerCustomer ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-neutral-200/70 bg-[#F7F7F8] px-4 py-3.5">
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                      DEMAND METRIC
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-neutral-950">
                      420 Signups
                    </p>
                  </div>

                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDECE7] text-[#F04E2A]">
                    <Bell className="h-4 w-4" strokeWidth={2} />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Active Discount & Coupon Table */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)]">
          <div className="flex flex-col justify-between gap-3 bg-[#09090B] px-6 py-5 text-white sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-sm font-bold tracking-wide text-white uppercase sm:text-base">
                Active Discount &amp; Coupon Table
              </h2>
              <p className="mt-0.5 text-xs text-neutral-400">
                Manage automated discount rules and promotional coupon codes.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white sm:self-auto">
              <ListFilter className="h-3.5 w-3.5 text-[#F04E2A]" />
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as 'all' | 'active' | 'inactive'
                  )
                }
                aria-label="Filter coupon status"
                className="bg-transparent text-xs font-bold text-white focus:outline-none [&>option]:bg-[#09090B] [&>option]:text-white"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-[#F8F8F9] text-[10px] font-bold tracking-[0.1em] text-neutral-500 uppercase">
                  <th className="px-6 py-3.5">PROMO CODE</th>
                  <th className="px-4 py-3.5">DISCOUNT RULE</th>
                  <th className="px-4 py-3.5">APPLIES TO</th>
                  <th className="px-4 py-3.5">REDEMPTIONS</th>
                  <th className="px-4 py-3.5">EXPIRY DATE</th>
                  <th className="px-6 py-3.5 text-right">STATUS</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-neutral-100">
                {visiblePromos.map((promo) => (
                  <tr
                    key={promo.id}
                    className="transition-colors hover:bg-neutral-50/70"
                  >
                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-[#09090B] px-2.5 py-1 font-mono text-xs font-bold text-white">
                        {promo.code}
                      </span>
                    </td>

                    <td className="px-4 py-4 font-semibold text-neutral-900">
                      {promo.rule}
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-block rounded-lg bg-[#F4F4F5] px-2.5 py-1 text-[10px] font-bold text-neutral-700">
                        {promo.appliesTo}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="min-w-[82px] font-mono text-[11px] font-semibold text-neutral-700">
                          {promo.redemptionsText}
                        </span>
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-neutral-200">
                          <div
                            className="h-full rounded-full bg-[#F04E2A]"
                            style={{ width: `${promo.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 font-mono text-[11px] text-neutral-600">
                      {promo.expiryDate}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={promo.active}
                        aria-label={`Toggle ${promo.code}`}
                        onClick={() => togglePromoStatus(promo.id)}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                          promo.active ? 'bg-[#F04E2A]' : 'bg-neutral-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                            promo.active ? 'translate-x-4.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
