import { useState } from 'react';
import {
  ArrowLeft,
  Barcode,
  Box,
  Check,
  CheckCircle2,
  Printer,
  Truck,
  User,
} from 'lucide-react';
import { apiRequest } from '@/services/api';

interface PickItem {
  id: string;
  name: string;
  sizeSpec: string;
  colorway: string;
  bin: string;
  qty: number;
  image: string;
  scanned: boolean;
}

interface TimelineEntry {
  id: string;
  title: string;
  time: string;
  description: string;
  solid?: boolean;
}

const INITIAL_PICK_ITEMS: PickItem[] = [
  {
    id: 'pick-1',
    name: 'Nike Air Max Scorpion FK',
    sizeSpec: 'US 9.5 • Standard D',
    colorway: 'Solar Coral',
    bin: 'Bin: Aisle 4 • Shelf B2',
    qty: 1,
    image: '/images/cat-running.jpg',
    scanned: true,
  },
  {
    id: 'pick-2',
    name: 'Salomon XT-6 Advanced',
    sizeSpec: 'US 10.0 • Wide',
    colorway: 'Solar Coral',
    bin: 'Bin: Aisle 2 • Shelf A8',
    qty: 1,
    image: '/images/prod-vapor-x.jpg',
    scanned: true,
  },
];

const INITIAL_TIMELINE: TimelineEntry[] = [
  {
    id: 'tl-1',
    title: 'Stock Reserved',
    time: '10:14 AM',
    description: 'Inventory allocated across 2 fulfillment zones automatically.',
  },
  {
    id: 'tl-2',
    title: 'Payment Captured',
    time: '10:14 AM',
    description: 'Auth successful via Visa ending in 4092 (Rs. 126,000 LKR).',
  },
  {
    id: 'tl-3',
    title: 'Order Placed',
    time: '10:13 AM',
    description: 'Checkout completed from storefront (IP: 192.0.2.45).',
    solid: true,
  },
];

interface AdminOrderFulfillmentViewProps {
  onBackToProducts: () => void;
}

export default function AdminOrderFulfillmentView({
  onBackToProducts,
}: AdminOrderFulfillmentViewProps) {
  const [verifyScan, setVerifyScan] = useState(true);
  const [pickItems, setPickItems] = useState<PickItem[]>(INITIAL_PICK_ITEMS);
  const [carrier, setCarrier] = useState('DHL Express Worldwide');
  const [trackingNumber, setTrackingNumber] = useState('TRK-88492011');
  const [orderStatus, setOrderStatus] = useState<'Ready to Pack' | 'Shipped'>(
    'Ready to Pack'
  );
  const [timeline, setTimeline] = useState<TimelineEntry[]>(INITIAL_TIMELINE);
  const [toast, setToast] = useState<string | null>(null);

  const scannedCount = pickItems.filter((i) => i.scanned).length;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2500);
  };

  const toggleItemScanned = (id: string) => {
    setPickItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, scanned: !item.scanned } : item
      )
    );
  };

  const handleMarkShipped = async () => {
    if (orderStatus === 'Shipped') return;
    setOrderStatus('Shipped');
    setTimeline((prev) => [
      {
        id: `tl-${Date.now()}`,
        title: 'Dispatched & Customer Notified',
        time: 'Just now',
        description: `Handed off to ${carrier} (${trackingNumber}). Tracking email sent to marcus.v@example.com.`,
      },
      ...prev,
    ]);
    try {
      await apiRequest('/orders/%23SH-90412/fulfill', {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'Shipped',
          carrier,
          trackingNumber,
        }),
      });
    } catch {
      // optimistic UI fallback
    }
    showToast('Order #SH-90412 marked as shipped and customer notified.');
  };

  return (
    <>
      {/* Obsidian Fulfillment Header */}
      <div className="relative overflow-hidden bg-[#09090B] px-6 py-7 text-white">
        <div className="pointer-events-none absolute -top-24 right-10 h-60 w-60 rounded-full bg-[#F04E2A]/20 blur-3xl" />
        <div className="relative z-10">
          <button
            type="button"
            onClick={onBackToProducts}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-neutral-400 uppercase transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Overview</span>
          </button>

          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl font-bold tracking-tight text-white uppercase sm:text-3xl">
                Order #SH-90412
              </h1>

              <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-[10px] font-bold tracking-wider text-sky-300 uppercase">
                Paid • Visa
              </span>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase ${
                  orderStatus === 'Shipped'
                    ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                    : 'border border-[#F04E2A]/40 bg-[#F04E2A]/20 text-[#FF896D]'
                }`}
              >
                {orderStatus}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Packing Slip</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  showToast(`Shipping label generated for ${trackingNumber}.`)
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#F04E2A] px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-lg shadow-[#F04E2A]/30 transition-all hover:bg-[#D94120]"
              >
                <Truck className="h-3.5 w-3.5" />
                <span>Generate Label</span>
              </button>
            </div>
          </div>

          {toast && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200">
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span>{toast}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main 2-Column Fulfillment Workspace */}
      <main className="flex-1 p-6">
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          {/* Left Column: Items to Pick + Fulfillment Timeline Log */}
          <div className="space-y-6 xl:col-span-8">
            {/* Items to Pick */}
            <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)]">
              <div className="flex flex-col justify-between gap-3 border-b border-neutral-100 px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-sm font-bold tracking-wide text-neutral-950 uppercase">
                      Items to Pick ({pickItems.length} Pairs)
                    </h2>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
                      {scannedCount}/{pickItems.length} Scanned
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Verify each pair via barcode scanning before sealing box.
                  </p>
                </div>

                <div className="inline-flex items-center gap-3 self-start rounded-xl border border-neutral-200/70 bg-[#F7F7F8] px-3.5 py-2 sm:self-auto">
                  <span className="text-[11px] font-bold text-neutral-800">
                    Verify Barcode Scan
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={verifyScan}
                    aria-label="Verify Barcode Scan"
                    onClick={() => setVerifyScan((prev) => !prev)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      verifyScan ? 'bg-[#F04E2A]' : 'bg-neutral-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        verifyScan ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Pick List Rows */}
              <div className="space-y-3.5 p-6">
                {pickItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200/70 bg-[#F7F7F8] p-4 transition-colors hover:border-neutral-300 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => toggleItemScanned(item.id)}
                        aria-label={`Toggle scanned status for ${item.name}`}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors ${
                          item.scanned
                            ? 'bg-[#F04E2A] text-white'
                            : 'border border-neutral-300 bg-white'
                        }`}
                      >
                        {item.scanned && (
                          <Check className="h-3 w-3" strokeWidth={3} />
                        )}
                      </button>

                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-14 shrink-0 rounded-xl bg-white object-cover shadow-2xs"
                      />

                      <div>
                        <h3 className="font-display text-sm font-bold text-neutral-950">
                          {item.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-neutral-800 shadow-2xs">
                            {item.sizeSpec}
                          </span>
                          <span className="text-neutral-500">
                            {item.colorway}
                          </span>
                        </div>
                        <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[10px] font-medium text-neutral-500">
                          <Box className="h-3 w-3 text-[#F04E2A]" />
                          <span>{item.bin}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-center">
                      <span className="font-mono text-xs font-bold text-neutral-950">
                        Qty: {item.qty}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                          item.scanned
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.scanned ? 'Scanned ✓' : 'Pending Scan'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Fulfillment Timeline Log */}
            <section className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)]">
              <h2 className="font-display text-sm font-bold tracking-wide text-neutral-950 uppercase">
                Fulfillment Timeline Log
              </h2>

              <ol className="mt-5 space-y-5 border-l-2 border-neutral-200 pl-5">
                {timeline.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span
                      className={`absolute top-1 -left-[27px] h-3 w-3 rounded-full border-2 ${
                        entry.solid
                          ? 'border-[#09090B] bg-[#09090B]'
                          : 'border-[#F04E2A] bg-white'
                      }`}
                    />
                    <div className="flex flex-wrap items-baseline gap-2">
                      <p className="text-xs font-bold text-neutral-950">
                        {entry.title}
                      </p>
                      <span className="font-mono text-[10px] font-medium text-neutral-400">
                        {entry.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {entry.description}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Right Column: Customer & Shipping + Obsidian-Capped Courier Dispatch */}
          <div className="space-y-6 xl:col-span-4">
            {/* Customer & Shipping */}
            <section className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)]">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-sm font-bold tracking-wide text-neutral-950 uppercase">
                  Customer &amp; Shipping
                </h2>
                <span className="rounded-full bg-[#FDECE7] px-2.5 py-1 text-[10px] font-bold text-[#F04E2A]">
                  Express Next-Day
                </span>
              </div>

              <div className="mt-5 flex items-start gap-3 border-t border-neutral-100 pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#09090B] text-white">
                  <User className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <div className="text-xs">
                  <p className="font-bold text-neutral-950">Marcus Vance</p>
                  <p className="mt-0.5 text-neutral-500">+1 (555) 382-9910</p>
                  <p className="text-neutral-500">marcus.v@example.com</p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#F7F7F8] p-4">
                <p className="text-[10px] font-bold tracking-[0.14em] text-neutral-400 uppercase">
                  SHIPPING ADDRESS
                </p>
                <p className="mt-1.5 text-xs font-bold text-neutral-950">
                  742 Evergreen Terrace, Suite 4B
                </p>
                <p className="text-xs text-neutral-600">Springfield, OR 97477</p>

                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Address Verified by USPS CASS</span>
                </div>
              </div>
            </section>

            {/* Courier Dispatch */}
            <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)]">
              <div className="bg-[#09090B] px-6 py-4 text-white">
                <h2 className="font-display text-sm font-bold tracking-wide uppercase">
                  Courier Dispatch
                </h2>
                <p className="mt-0.5 text-[11px] text-neutral-400">
                  Assign carrier &amp; trigger live tracking email
                </p>
              </div>

              <div className="space-y-4 p-6">
                <div>
                  <label
                    htmlFor="admin-carrier"
                    className="block text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase"
                  >
                    Carrier Service
                  </label>
                  <select
                    id="admin-carrier"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-[#F7F7F8] px-3.5 py-2.5 text-xs font-semibold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                  >
                    <option>DHL Express Worldwide</option>
                    <option>FedEx Priority Overnight</option>
                    <option>UPS Next Day Air</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-tracking"
                    className="block text-[10px] font-bold tracking-[0.12em] text-neutral-500 uppercase"
                  >
                    Tracking Number
                  </label>
                  <div className="relative mt-1.5">
                    <Barcode className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                    <input
                      id="admin-tracking"
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="w-full rounded-xl border border-neutral-200 bg-[#F7F7F8] py-2.5 pr-3 pl-10 font-mono text-xs font-bold text-neutral-900 focus:border-[#F04E2A] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleMarkShipped}
                  disabled={orderStatus === 'Shipped'}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#09090B] px-4 py-3 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#F04E2A] disabled:bg-emerald-600"
                >
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>
                    {orderStatus === 'Shipped'
                      ? 'Shipped & Notified ✓'
                      : 'Mark Shipped & Notify'}
                  </span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
