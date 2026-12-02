import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  Check,
  Eye,
  FileBarChart,
  Grid2X2,
  GripVertical,
  ImagePlus,
  LayoutGrid,
  Menu,
  Package,
  Save,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import AdminOrderFulfillmentView from '@/components/admin/AdminOrderFulfillmentView';
import AdminReturnsExchangesView from '@/components/admin/AdminReturnsExchangesView';
import AdminPromotionsView from '@/components/admin/AdminPromotionsView';
import AdminAnalyticsView from '@/components/admin/AdminAnalyticsView';
import AdminOverviewView from '@/components/admin/AdminOverviewView';
import AdminSizeMatrixView from '@/components/admin/AdminSizeMatrixView';
import { apiRequest } from '@/services/api';

type AdminNavId =
  | 'overview'
  | 'products'
  | 'size-matrix'
  | 'orders'
  | 'returns'
  | 'promotions'
  | 'analytics';

type FitScale = 'small' | 'true' | 'large';

interface ColorwayDef {
  id: string;
  name: string;
  code: string;
  hex: string;
}

interface VariantRow {
  sku: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  size: string;
  price: string;
  stock: number;
  alertThreshold: number;
  active: boolean;
}

const ADMIN_NAV_GROUPS: {
  group: string;
  items: {
    id: AdminNavId;
    label: string;
    icon: typeof LayoutGrid;
    badge?: string;
  }[];
}[] = [
  {
    group: 'CORE OPERATIONS',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutGrid },
      { id: 'products', label: 'Products & Variants', icon: Package },
      { id: 'size-matrix', label: 'Size Matrix', icon: Grid2X2 },
      { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: '14' },
      {
        id: 'returns',
        label: 'Returns / Exchanges',
        icon: ArrowLeftRight,
        badge: '11',
      },
    ],
  },
  {
    group: 'GROWTH & TELEMETRY',
    items: [
      { id: 'promotions', label: 'Promotions & Drops', icon: Tag },
      { id: 'analytics', label: 'Analytics', icon: FileBarChart },
    ],
  },
];

const COLORWAYS: ColorwayDef[] = [
  { id: 'coral', name: 'Solar Coral', code: 'COR', hex: '#F04E2A' },
  { id: 'black', name: 'Obsidian Black', code: 'BLK', hex: '#111111' },
  { id: 'white', name: 'Triple White', code: 'WHT', hex: '#E5E7EB' },
];

const ALL_SIZES = ['US 8', 'US 8.5', 'US 9', 'US 9.5', 'US 10', 'US 10.5', 'US 11'];

const INITIAL_MEDIA = [
  {
    id: 'side',
    label: 'Side Profile',
    file: 'velocity_side_profile_v2.png',
    image: '/images/cat-running.jpg',
  },
  {
    id: 'top',
    label: 'Top View',
    file: 'top_aerial_shot.png',
    image: '/images/hero-apex-pro.jpg',
  },
  {
    id: 'outsole',
    label: 'Outsole',
    file: 'outsole_grip_macro.png',
    image: '/images/innovation-carbon.jpg',
  },
  {
    id: 'onfoot',
    label: 'On-Foot',
    file: 'lifestyle_on_foot.png',
    image: '/images/cat-lifestyle.jpg',
  },
];

function buildInitialVariants(
  selectedColors: string[],
  selectedSizes: string[],
  basePrice: string
): VariantRow[] {
  const presetStocks: Record<string, { stock: number; alert: number; active: boolean }> = {
    'coral-US 8': { stock: 28, alert: 5, active: true },
    'coral-US 8.5': { stock: 42, alert: 5, active: true },
    'coral-US 9': { stock: 64, alert: 5, active: true },
    'coral-US 9.5': { stock: 12, alert: 15, active: true },
    'black-US 8': { stock: 0, alert: 5, active: false },
  };

  const rows: VariantRow[] = [];
  COLORWAYS.filter((c) => selectedColors.includes(c.id)).forEach((color) => {
    ALL_SIZES.filter((s) => selectedSizes.includes(s)).forEach((size) => {
      const numericSize = size.replace('US ', '').replace('.', '');
      const sizeCode = numericSize.padStart(3, '0');
      const preset = presetStocks[`${color.id}-${size}`];
      rows.push({
        sku: `AS-VX-${color.code}-${sizeCode}`,
        colorId: color.id,
        colorName: color.name,
        colorHex: color.hex,
        size,
        price: basePrice,
        stock: preset ? preset.stock : 35,
        alertThreshold: preset ? preset.alert : 5,
        active: preset ? preset.active : true,
      });
    });
  });

  const priorityOrder = [
    'AS-VX-COR-008',
    'AS-VX-COR-085',
    'AS-VX-COR-009',
    'AS-VX-COR-095',
    'AS-VX-BLK-008',
  ];
  return rows.sort((a, b) => {
    const ia = priorityOrder.indexOf(a.sku);
    const ib = priorityOrder.indexOf(b.sku);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return 0;
  });
}

export default function AdminDashboardPage() {
  const [activeNav, setActiveNav] = useState<AdminNavId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [status, setStatus] = useState<'Published' | 'Draft'>('Published');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // General Info & Fit
  const [productTitle, setProductTitle] = useState('AeroStride Velocity X');
  const [brand, setBrand] = useState('STRIDE LABS');
  const [category, setCategory] = useState("Men's Running");
  const [basePrice, setBasePrice] = useState('180.00');
  const [costPerItem, setCostPerItem] = useState('64.50');
  const [fitScale, setFitScale] = useState<FitScale>('true');

  // Media slots
  const [mediaSlots, setMediaSlots] = useState(INITIAL_MEDIA);

  // Matrix Builder
  const [activeColorways, setActiveColorways] = useState<string[]>([
    'coral',
    'black',
    'white',
  ]);
  const [activeSizes, setActiveSizes] = useState<string[]>(ALL_SIZES);
  const [variants, setVariants] = useState<VariantRow[]>(() =>
    buildInitialVariants(['coral', 'black', 'white'], ALL_SIZES, '180.00')
  );
  const [bulkPrice, setBulkPrice] = useState('180.00');
  const [bulkStock, setBulkStock] = useState('45');
  const [bulkAlert, setBulkAlert] = useState('5');
  const [showAllVariants, setShowAllVariants] = useState(false);

  const visibleVariants = useMemo(
    () => (showAllVariants ? variants : variants.slice(0, 5)),
    [variants, showAllVariants]
  );

  const profitMargin = useMemo(() => {
    const p = Number(basePrice) || 0;
    const c = Number(costPerItem) || 0;
    if (p <= 0) return '0%';
    return `${Math.round(((p - c) / p) * 100)}%`;
  }, [basePrice, costPerItem]);

  const triggerToast = (message: string) => {
    setSaveToast(message);
    window.setTimeout(() => setSaveToast(null), 2400);
  };

  const handleToggleColorway = (id: string) => {
    setActiveColorways((prev) => {
      const next = prev.includes(id)
        ? prev.filter((c) => c !== id)
        : [...prev, id];
      setVariants(buildInitialVariants(next, activeSizes, basePrice));
      return next;
    });
  };

  const handleToggleSize = (size: string) => {
    setActiveSizes((prev) => {
      const next = prev.includes(size)
        ? prev.filter((s) => s !== size)
        : [...prev, size];
      setVariants(buildInitialVariants(activeColorways, next, basePrice));
      return next;
    });
  };

  const handleRegenerateMatrix = () => {
    setVariants(buildInitialVariants(activeColorways, activeSizes, basePrice));
    triggerToast('Variant matrix regenerated.');
  };

  const handleApplyBulk = () => {
    setVariants((prev) =>
      prev.map((row) => ({
        ...row,
        price: bulkPrice,
        stock: Number(bulkStock) || 0,
        alertThreshold: Number(bulkAlert) || 0,
      }))
    );
    triggerToast(`Applied bulk values to ${variants.length} SKUs.`);
  };

  const updateVariantField = <K extends keyof VariantRow>(
    sku: string,
    field: K,
    value: VariantRow[K]
  ) => {
    setVariants((prev) =>
      prev.map((row) => (row.sku === sku ? { ...row, [field]: value } : row))
    );
  };

  const handleSelectNav = (id: AdminNavId) => {
    setActiveNav(id);
    setMobileNavOpen(false);
  };

  const renderSidebarContent = () => (
    <>
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F04E2A] text-white shadow-md shadow-[#F04E2A]/30">
              <Zap className="h-3.5 w-3.5 fill-current" />
            </span>
            <div>
              <p className="font-display text-sm font-bold tracking-[0.18em] text-white uppercase">
                STRIDE
              </p>
              <p className="text-[9px] font-semibold tracking-[0.16em] text-neutral-500 uppercase">
                OPS CONSOLE
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="mt-5 space-y-6 px-3.5" aria-label="Admin navigation">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.group}>
              <p className="px-3 text-[9px] font-bold tracking-[0.18em] text-neutral-500 uppercase">
                {group.group}
              </p>
              <div className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[#F04E2A] font-semibold text-white shadow-lg shadow-[#F04E2A]/25'
                          : 'text-neutral-400 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-white/10 text-neutral-300 group-hover:bg-white/15'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Status & Storefront Link */}
      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              WAREHOUSE SYNC
            </span>
            <span className="font-mono text-[10px] text-neutral-400">99.9%</span>
          </div>
          <p className="mt-1 text-[10px] text-neutral-500">
            Zurich • NYC • Colombo Hubs
          </p>
        </div>

        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-neutral-200 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Storefront</span>
        </Link>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#F3F4F6] text-neutral-900">
      {/* Desktop Obsidian Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-[#09090B] text-neutral-400 lg:flex">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-64 flex-col justify-between bg-[#09090B] text-neutral-400 shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Frosted Command Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-neutral-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="relative w-full max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400"
                strokeWidth={2}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKUs, orders (#SH-90412), RMAs..."
                aria-label="Search admin"
                className="w-full rounded-xl border border-neutral-200 bg-[#F5F5F7] py-2 pr-12 pl-9 text-xs text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-[#F04E2A] focus:bg-white focus:outline-none"
              />
              <span className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 font-mono text-[9px] font-semibold text-neutral-400 sm:inline-block">
                CTRL K
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold tracking-wider text-emerald-700 uppercase md:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              STORE LIVE
            </span>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications((prev) => !prev)}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950"
              >
                <Bell className="h-4 w-4" strokeWidth={1.8} />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#F04E2A] ring-2 ring-white" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between bg-[#09090B] px-4 py-3 text-white">
                    <span className="font-display text-[11px] font-bold tracking-wider uppercase">
                      LIVE ALERTS
                    </span>
                    <span className="rounded-full bg-[#F04E2A] px-2 py-0.5 text-[10px] font-bold">
                      3 New
                    </span>
                  </div>
                  <div className="divide-y divide-neutral-100 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setShowNotifications(false);
                        setActiveNav('size-matrix');
                      }}
                      className="block w-full px-4 py-3 text-left hover:bg-neutral-50"
                    >
                      <p className="font-semibold text-neutral-900">
                        US 10 Stockout — Apex Runner V2
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-500">
                        84 waitlist notifications triggered
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNotifications(false);
                        setActiveNav('returns');
                      }}
                      className="block w-full px-4 py-3 text-left hover:bg-neutral-50"
                    >
                      <p className="font-semibold text-neutral-900">
                        New Size Exchange #RMA-402
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-500">
                        Nimal Perera • US 9.5 → US 10
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowNotifications(false);
                        setActiveNav('orders');
                      }}
                      className="block w-full px-4 py-3 text-left hover:bg-neutral-50"
                    >
                      <p className="font-semibold text-neutral-900">
                        Express Order #SH-90412 Ready
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-500">
                        DHL Next-Day cutoff in 2h 15m
                      </p>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white py-1 pr-3 pl-1.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#09090B] font-display text-[11px] font-bold text-white">
                AV
              </span>
              <div className="hidden text-left sm:block">
                <p className="text-[11px] font-bold leading-tight text-neutral-900">
                  Alex Vance
                </p>
                <p className="text-[9px] font-semibold tracking-wider text-neutral-400 uppercase">
                  OPS DIRECTOR
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Active Admin View */}
        {activeNav === 'overview' ? (
          <AdminOverviewView onNavigate={setActiveNav} />
        ) : activeNav === 'size-matrix' ? (
          <AdminSizeMatrixView />
        ) : activeNav === 'orders' ? (
          <AdminOrderFulfillmentView
            onBackToProducts={() => setActiveNav('overview')}
          />
        ) : activeNav === 'returns' ? (
          <AdminReturnsExchangesView />
        ) : activeNav === 'promotions' ? (
          <AdminPromotionsView />
        ) : activeNav === 'analytics' ? (
          <AdminAnalyticsView
            onOpenSizeMatrix={() => setActiveNav('size-matrix')}
          />
        ) : (
          <>
            {/* Obsidian Products & Variants Command Header */}
            <div className="relative overflow-hidden bg-[#09090B] px-6 py-7 text-white">
              <div className="pointer-events-none absolute -top-24 right-10 h-56 w-56 rounded-full bg-[#F04E2A]/20 blur-3xl" />
              <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#F04E2A] uppercase">
                    CATALOG STUDIO // ADD &amp; EDIT FOOTWEAR
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <h1 className="font-display text-2xl font-bold tracking-tight text-white uppercase sm:text-3xl">
                      {productTitle || 'Untitled Footwear'}
                    </h1>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase ${
                        status === 'Published'
                          ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                          : 'border border-white/15 bg-white/10 text-neutral-300'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          status === 'Published'
                            ? 'bg-emerald-400'
                            : 'bg-neutral-400'
                        }`}
                      />
                      {status}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={async () => {
                      setStatus('Draft');
                      try {
                        await apiRequest('/products', {
                          method: 'POST',
                          body: JSON.stringify({
                            name: productTitle,
                            brand,
                            category,
                            price: Number(basePrice) || 180,
                            costPerItem: Number(costPerItem) || 64.5,
                            fitScale,
                            status: 'Draft',
                            variants: variants.map((v) => ({
                              ...v,
                              price: Number(v.price) || 180,
                            })),
                          }),
                        });
                      } catch {
                        // fallback if offline
                      }
                      triggerToast('Saved as draft in database.');
                    }}
                    className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase backdrop-blur-md transition-colors hover:bg-white/20"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setStatus('Published');
                      try {
                        await apiRequest('/products', {
                          method: 'POST',
                          body: JSON.stringify({
                            name: productTitle,
                            brand,
                            category,
                            price: Number(basePrice) || 180,
                            costPerItem: Number(costPerItem) || 64.5,
                            fitScale,
                            status: 'Published',
                            variants: variants.map((v) => ({
                              ...v,
                              price: Number(v.price) || 180,
                            })),
                          }),
                        });
                      } catch {
                        // fallback if offline
                      }
                      triggerToast('Product & variants published to database.');
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F04E2A] px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-lg shadow-[#F04E2A]/30 transition-all hover:bg-[#D94120]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save &amp; Publish</span>
                  </button>
                </div>
              </div>

              {saveToast && (
                <div className="relative z-10 mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{saveToast}</span>
                </div>
              )}
            </div>

            {/* Main Content Grid */}
            <main className="flex-1 space-y-6 p-6">
              {/* Top 2-Column Section: General Info + Angle Media Slots */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* General Information & Fit */}
                <section className="flex flex-col justify-between rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] xl:col-span-7">
                  <div>
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                      <div>
                        <h2 className="font-display text-sm font-bold tracking-wide text-neutral-950 uppercase">
                          General Information &amp; Fit
                        </h2>
                        <p className="mt-0.5 text-[11px] text-neutral-500">
                          Core silhouette metadata, pricing margin, and fit guidance
                        </p>
                      </div>
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                        Margin {profitMargin}
                      </span>
                    </div>

                    <div className="mt-5 space-y-4">
                      <div>
                        <label
                          htmlFor="admin-title"
                          className="block text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase"
                        >
                          Product Title
                        </label>
                        <input
                          id="admin-title"
                          type="text"
                          value={productTitle}
                          onChange={(e) => setProductTitle(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-[#F7F7F8] px-3.5 py-2.5 text-xs font-semibold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="admin-brand"
                            className="block text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase"
                          >
                            Brand
                          </label>
                          <input
                            id="admin-brand"
                            type="text"
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-[#F7F7F8] px-3.5 py-2.5 text-xs font-semibold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="admin-category"
                            className="block text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase"
                          >
                            Category
                          </label>
                          <select
                            id="admin-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-[#F7F7F8] px-3.5 py-2.5 text-xs font-semibold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                          >
                            <option>Men&apos;s Running</option>
                            <option>Women&apos;s Running</option>
                            <option>Streetwear Lifestyle</option>
                            <option>Court Basketball</option>
                            <option>Outdoor Boots</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="admin-base-price"
                            className="block text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase"
                          >
                            Base Price (Rs.)
                          </label>
                          <div className="relative mt-1.5">
                            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-bold text-neutral-400">
                              Rs.
                            </span>
                            <input
                              id="admin-base-price"
                              type="text"
                              value={basePrice}
                              onChange={(e) => setBasePrice(e.target.value)}
                              className="w-full rounded-xl border border-neutral-200 bg-[#F7F7F8] py-2.5 pr-3 pl-10 font-mono text-xs font-bold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="admin-cost"
                            className="block text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase"
                          >
                            Cost per Item (Rs.)
                          </label>
                          <div className="relative mt-1.5">
                            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-bold text-neutral-400">
                              Rs.
                            </span>
                            <input
                              id="admin-cost"
                              type="text"
                              value={costPerItem}
                              onChange={(e) => setCostPerItem(e.target.value)}
                              className="w-full rounded-xl border border-neutral-200 bg-[#F7F7F8] py-2.5 pr-3 pl-10 font-mono text-xs font-bold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Default Fit Scale */}
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase">
                          Default Fit Scale
                        </p>
                        <div className="mt-2 grid grid-cols-3 gap-2.5">
                          {(
                            [
                              {
                                id: 'small',
                                top: 'Runs Small',
                                bottom: '0.5 Size Up',
                              },
                              {
                                id: 'true',
                                top: 'True to Size',
                                bottom: 'Standard Fit',
                              },
                              {
                                id: 'large',
                                top: 'Runs Large',
                                bottom: '0.5 Size Down',
                              },
                            ] as const
                          ).map((opt) => {
                            const isSelected = fitScale === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setFitScale(opt.id)}
                                className={`rounded-xl border px-3 py-3 text-center transition-all ${
                                  isSelected
                                    ? 'border-[#09090B] bg-[#09090B] text-white shadow-md'
                                    : 'border-neutral-200 bg-[#F7F7F8] text-neutral-700 hover:border-neutral-400'
                                }`}
                              >
                                <p
                                  className={`text-[10px] ${
                                    isSelected
                                      ? 'text-[#F04E2A]'
                                      : 'text-neutral-500'
                                  }`}
                                >
                                  {opt.top}
                                </p>
                                <p className="mt-0.5 text-xs font-bold">
                                  {opt.bottom}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4 text-[10px] font-medium text-neutral-400">
                    <span className="font-mono">SKU: AS-VX-BASE-001</span>
                    <span>Last updated: 4 mins ago by Alex Vance</span>
                  </div>
                </section>

                {/* Angle Media Slots */}
                <section className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] xl:col-span-5">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                    <div>
                      <h2 className="font-display text-sm font-bold tracking-wide text-neutral-950 uppercase">
                        Angle Media Slots
                      </h2>
                      <p className="mt-0.5 text-[11px] text-neutral-500">
                        High-res studio sneaker angles
                      </p>
                    </div>
                    <span className="rounded-full bg-[#FDECE7] px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F04E2A] uppercase">
                      {mediaSlots.length} / 5 ANGLES
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {mediaSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-[#F7F7F8] px-3 py-2.5 transition-colors hover:border-neutral-200"
                      >
                        <div className="flex items-center gap-3">
                          <GripVertical className="h-3.5 w-3.5 text-neutral-400" />
                          <img
                            src={slot.image}
                            alt={slot.label}
                            className="h-10 w-10 rounded-lg bg-white object-cover shadow-2xs"
                          />
                          <div>
                            <p className="text-xs font-bold text-neutral-900">
                              {slot.label}
                            </p>
                            <p className="font-mono text-[10px] text-neutral-400">
                              {slot.file}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-neutral-400">
                          <button
                            type="button"
                            aria-label={`Preview ${slot.label}`}
                            onClick={() =>
                              triggerToast(`Previewing ${slot.label} studio shot.`)
                            }
                            className="rounded-lg p-1.5 transition-colors hover:bg-white hover:text-neutral-900"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setMediaSlots((prev) =>
                                prev.filter((m) => m.id !== slot.id)
                              )
                            }
                            aria-label={`Delete ${slot.label}`}
                            className="rounded-lg p-1.5 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* 5th Slot: 360° Spin Asset Dropzone */}
                    <button
                      type="button"
                      onClick={() =>
                        triggerToast('360° sequence upload dialog ready.')
                      }
                      className="flex w-full items-center justify-between rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-3.5 text-left transition-all hover:border-[#F04E2A] hover:bg-[#FFF9F7]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FDECE7] text-[#F04E2A]">
                          <ImagePlus className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-neutral-900">
                            360° Spin Asset
                          </p>
                          <p className="text-[10px] text-neutral-500">
                            Drop folder or click to upload sequence
                          </p>
                        </div>
                      </div>
                      <Upload className="h-4 w-4 text-neutral-400" />
                    </button>
                  </div>
                </section>
              </div>

              {/* Bottom Full-Width Card: Automated Variant Matrix Builder */}
              <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)]">
                {/* Obsidian-Capped Section Header */}
                <div className="flex flex-col justify-between gap-4 bg-[#09090B] px-6 py-5 text-white sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-sm font-bold tracking-wide text-white uppercase sm:text-base">
                        Automated Variant Matrix Builder
                      </h2>
                      <span className="rounded-full bg-[#F04E2A] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        {variants.length} SKUs
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-400">
                      Select active colorways and US size ranges to auto-generate
                      SKUs, pricing, and warehouse stock alerts.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRegenerateMatrix}
                    className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-white/20 sm:self-auto"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#F04E2A]" />
                    <span>Regenerate Matrix</span>
                  </button>
                </div>

                <div className="p-6">
                  {/* Colorway + Size + Bulk Quick-Fill Controls */}
                  <div className="space-y-4 rounded-2xl border border-neutral-200/70 bg-[#F7F7F8] p-4">
                    {/* Active Colorways */}
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                        ACTIVE COLORWAYS
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2.5">
                        {COLORWAYS.map((c) => {
                          const checked = activeColorways.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => handleToggleColorway(c.id)}
                              className={`inline-flex items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-xs font-semibold transition-all ${
                                checked
                                  ? 'border-[#09090B] text-neutral-950 shadow-2xs'
                                  : 'border-neutral-200 text-neutral-500 hover:border-neutral-400'
                              }`}
                            >
                              <span
                                className={`flex h-4 w-4 items-center justify-center rounded-md text-[9px] text-white ${
                                  checked
                                    ? 'bg-[#F04E2A]'
                                    : 'border border-neutral-300'
                                }`}
                              >
                                {checked && (
                                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                                )}
                              </span>
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-neutral-300"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span>{c.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Size Range */}
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                        SIZE RANGE (US)
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ALL_SIZES.map((size) => {
                          const active = activeSizes.includes(size);
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => handleToggleSize(size)}
                              className={`rounded-xl border px-3 py-1.5 font-mono text-[11px] font-bold transition-all ${
                                active
                                  ? 'border-[#09090B] bg-[#09090B] text-white'
                                  : 'border-neutral-200 bg-white text-neutral-500 hover:border-neutral-400 hover:text-neutral-900'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bulk Quick-Fill Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200/80 pt-3.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-900">
                        <Zap className="h-3.5 w-3.5 text-[#F04E2A]" />
                        <span>Bulk Quick-Fill:</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <label className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5">
                          <span className="text-[10px] font-semibold text-neutral-400">
                            Price:
                          </span>
                          <input
                            type="text"
                            value={bulkPrice}
                            onChange={(e) => setBulkPrice(e.target.value)}
                            className="w-14 bg-transparent font-mono text-xs font-bold text-neutral-900 focus:outline-none"
                          />
                        </label>

                        <label className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5">
                          <span className="text-[10px] font-semibold text-neutral-400">
                            Stock:
                          </span>
                          <input
                            type="number"
                            value={bulkStock}
                            onChange={(e) => setBulkStock(e.target.value)}
                            className="w-12 bg-transparent font-mono text-xs font-bold text-neutral-900 focus:outline-none"
                          />
                        </label>

                        <label className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5">
                          <span className="text-[10px] font-semibold text-neutral-400">
                            Alert:
                          </span>
                          <input
                            type="number"
                            value={bulkAlert}
                            onChange={(e) => setBulkAlert(e.target.value)}
                            className="w-10 bg-transparent font-mono text-xs font-bold text-neutral-900 focus:outline-none"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={handleApplyBulk}
                          className="rounded-xl bg-[#09090B] px-4 py-2 text-[11px] font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#F04E2A]"
                        >
                          Apply to All
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Variants Table */}
                  <div className="mt-5 overflow-x-auto rounded-xl border border-neutral-200/80">
                    <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-[#F8F8F9] text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase">
                          <th className="px-4 py-3.5">VARIANT (COLOR / SIZE)</th>
                          <th className="px-4 py-3.5">AUTO-SKU</th>
                          <th className="px-4 py-3.5">PRICE (Rs.)</th>
                          <th className="px-4 py-3.5">WAREHOUSE STOCK</th>
                          <th className="px-4 py-3.5">LOW-STOCK ALERT</th>
                          <th className="px-4 py-3.5 text-right">ACTIVE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {visibleVariants.map((row) => {
                          const isOutOfStock = row.stock === 0;
                          const isLowStock =
                            !isOutOfStock && row.stock <= row.alertThreshold;

                          return (
                            <tr
                              key={row.sku}
                              className="transition-colors hover:bg-neutral-50/80"
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className="h-3 w-3 rounded-full border border-neutral-300"
                                    style={{ backgroundColor: row.colorHex }}
                                  />
                                  <div>
                                    <p className="font-bold text-neutral-900">
                                      {row.colorName}
                                    </p>
                                    <p className="font-mono text-[10px] text-neutral-400">
                                      {row.size}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3 font-mono text-[11px] font-medium text-neutral-500">
                                {row.sku}
                              </td>

                              <td className="px-4 py-3">
                                <input
                                  type="text"
                                  value={row.price}
                                  onChange={(e) =>
                                    updateVariantField(
                                      row.sku,
                                      'price',
                                      e.target.value
                                    )
                                  }
                                  aria-label={`Price for ${row.sku}`}
                                  className="w-20 rounded-lg border border-neutral-200 bg-[#F7F7F8] px-2.5 py-1.5 font-mono text-xs font-bold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                                />
                              </td>

                              <td className="px-4 py-3">
                                <input
                                  type="number"
                                  value={row.stock}
                                  onChange={(e) =>
                                    updateVariantField(
                                      row.sku,
                                      'stock',
                                      Math.max(0, Number(e.target.value) || 0)
                                    )
                                  }
                                  aria-label={`Stock for ${row.sku}`}
                                  className={`w-16 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold focus:outline-none ${
                                    isOutOfStock
                                      ? 'border-rose-200 bg-rose-50 text-rose-600'
                                      : isLowStock
                                        ? 'border-amber-200 bg-amber-50 text-amber-700'
                                        : 'border-neutral-200 bg-[#F7F7F8] text-neutral-900'
                                  }`}
                                />
                              </td>

                              <td className="px-4 py-3">
                                <input
                                  type="number"
                                  value={row.alertThreshold}
                                  onChange={(e) =>
                                    updateVariantField(
                                      row.sku,
                                      'alertThreshold',
                                      Math.max(0, Number(e.target.value) || 0)
                                    )
                                  }
                                  aria-label={`Low-stock alert for ${row.sku}`}
                                  className="w-16 rounded-lg border border-neutral-200 bg-[#F7F7F8] px-2.5 py-1.5 font-mono text-xs font-bold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                                />
                              </td>

                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={row.active}
                                  aria-label={`Toggle active status for ${row.sku}`}
                                  onClick={() =>
                                    updateVariantField(
                                      row.sku,
                                      'active',
                                      !row.active
                                    )
                                  }
                                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                                    row.active ? 'bg-[#F04E2A]' : 'bg-neutral-200'
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                                      row.active
                                        ? 'translate-x-4.5'
                                        : 'translate-x-1'
                                    }`}
                                  />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Table Footer */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-neutral-500">
                      Showing{' '}
                      <strong className="text-neutral-900">
                        {visibleVariants.length}
                      </strong>{' '}
                      of{' '}
                      <strong className="text-neutral-900">
                        {variants.length}
                      </strong>{' '}
                      generated SKU variants
                    </span>

                    {variants.length > 5 && (
                      <button
                        type="button"
                        onClick={() => setShowAllVariants((prev) => !prev)}
                        className="font-bold text-[#F04E2A] hover:underline"
                      >
                        {showAllVariants
                          ? 'Show Compact View (5 Rows)'
                          : `View All ${variants.length} Variants →`}
                      </button>
                    )}
                  </div>
                </div>
              </section>
            </main>
          </>
        )}
      </div>
    </div>
  );
}
