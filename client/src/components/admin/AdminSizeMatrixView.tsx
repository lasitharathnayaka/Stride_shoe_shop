import { useEffect, useMemo, useState } from 'react';
import { Check, Plus, RefreshCw } from 'lucide-react';
import { apiRequest } from '@/services/api';

const MATRIX_SIZES = [
  'US 7',
  'US 8',
  'US 8.5',
  'US 9',
  'US 9.5',
  'US 10',
  'US 10.5',
  'US 11',
  'US 12',
];

interface MatrixProductRow {
  id: string;
  name: string;
  sku: string;
  category: 'Running' | 'Lifestyle' | 'Trail';
  image: string;
  stockBySize: Record<string, number>;
}

const INITIAL_MATRIX: MatrixProductRow[] = [
  {
    id: 'mx-1',
    name: 'AeroStride Velocity X',
    sku: 'AS-VX-BASE-001',
    category: 'Running',
    image: '/images/prod-vapor-x.jpg',
    stockBySize: {
      'US 7': 14,
      'US 8': 28,
      'US 8.5': 42,
      'US 9': 64,
      'US 9.5': 12,
      'US 10': 0,
      'US 10.5': 19,
      'US 11': 25,
      'US 12': 11,
    },
  },
  {
    id: 'mx-2',
    name: 'TrailBlazer GTX',
    sku: 'STR-TB-GTX-09',
    category: 'Trail',
    image: '/images/prod-terra-trail.jpg',
    stockBySize: {
      'US 7': 18,
      'US 8': 22,
      'US 8.5': 16,
      'US 9': 9,
      'US 9.5': 0,
      'US 10': 6,
      'US 10.5': 24,
      'US 11': 19,
      'US 12': 8,
    },
  },
  {
    id: 'mx-3',
    name: 'Apex Runner V2',
    sku: 'STR-APX-02',
    category: 'Running',
    image: '/images/cat-running.jpg',
    stockBySize: {
      'US 7': 20,
      'US 8': 31,
      'US 8.5': 26,
      'US 9': 15,
      'US 9.5': 4,
      'US 10': 0,
      'US 10.5': 18,
      'US 11': 14,
      'US 12': 10,
    },
  },
  {
    id: 'mx-4',
    name: 'Kinetics Runner Prime',
    sku: 'STR-KIN-PRM',
    category: 'Lifestyle',
    image: '/images/prod-kinetic.jpg',
    stockBySize: {
      'US 7': 15,
      'US 8': 24,
      'US 8.5': 19,
      'US 9': 32,
      'US 9.5': 28,
      'US 10': 22,
      'US 10.5': 17,
      'US 11': 6,
      'US 12': 12,
    },
  },
  {
    id: 'mx-5',
    name: 'Urban Court Low',
    sku: 'STR-CRT-LW',
    category: 'Lifestyle',
    image: '/images/cat-lifestyle.jpg',
    stockBySize: {
      'US 7': 25,
      'US 8': 29,
      'US 8.5': 0,
      'US 9': 36,
      'US 9.5': 41,
      'US 10': 33,
      'US 10.5': 21,
      'US 11': 18,
      'US 12': 14,
    },
  },
];

export default function AdminSizeMatrixView() {
  const [rows, setRows] = useState<MatrixProductRow[]>(INITIAL_MATRIX);
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | 'Running' | 'Lifestyle' | 'Trail'
  >('All');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<MatrixProductRow[]>('/admin/size-matrix')
      .then((data) => {
        if (data.length > 0) setRows(data);
      })
      .catch(() => {
        // Keep fallback matrix if API server is offline
      });
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const filteredRows = useMemo(() => {
    if (categoryFilter === 'All') return rows;
    return rows.filter((r) => r.category === categoryFilter);
  }, [rows, categoryFilter]);

  const handleCellRestock = async (rowId: string, size: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
              ...row,
              stockBySize: {
                ...row.stockBySize,
                [size]: (row.stockBySize[size] ?? 0) + 10,
              },
            }
          : row
      )
    );
    try {
      await apiRequest('/admin/size-matrix/restock', {
        method: 'PATCH',
        body: JSON.stringify({ productId: rowId, size, amount: 10 }),
      });
    } catch {
      // optimistic UI fallback
    }
    showToast(`Added +10 pairs to ${size} warehouse allocation.`);
  };

  const handleAutoReplenish = async () => {
    let replenishedCount = 0;
    setRows((prev) =>
      prev.map((row) => {
        const updated = { ...row.stockBySize };
        MATRIX_SIZES.forEach((size) => {
          if ((updated[size] ?? 0) < 15) {
            updated[size] = 25;
            replenishedCount += 1;
          }
        });
        return { ...row, stockBySize: updated };
      })
    );
    try {
      const res = await apiRequest<{ replenishedCount: number }>(
        '/admin/size-matrix/auto-replenish',
        { method: 'POST' }
      );
      replenishedCount = res.replenishedCount;
    } catch {
      // optimistic UI fallback
    }
    showToast(
      replenishedCount > 0
        ? `Auto-replenished ${replenishedCount} low/out-of-stock size cells to 25 pairs.`
        : 'All size cells are already above threshold.'
    );
  };

  const getCellStyle = (qty: number) => {
    if (qty === 0) {
      return 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100';
    }
    if (qty < 15) {
      return 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100';
    }
    return 'border-emerald-200/80 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100';
  };

  return (
    <>
      {/* Obsidian Inventory Telemetry Header */}
      <div className="relative overflow-hidden bg-[#09090B] px-6 py-7 text-white">
        <div className="pointer-events-none absolute -top-24 right-10 h-60 w-60 rounded-full bg-[#F04E2A]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#F04E2A] uppercase">
              INVENTORY TELEMETRY // WAREHOUSE GRID
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white uppercase sm:text-3xl">
              Global Footwear Size Matrix
            </h1>
            <p className="mt-1 text-xs text-neutral-400">
              Live pair allocation across US 7 – US 12. Click any size cell to
              quick-restock +10 pairs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(
                  e.target.value as 'All' | 'Running' | 'Lifestyle' | 'Trail'
                )
              }
              aria-label="Filter matrix by category"
              className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white backdrop-blur-md focus:border-[#F04E2A] focus:outline-none [&>option]:bg-[#09090B] [&>option]:text-white"
            >
              <option value="All">All Categories</option>
              <option value="Running">Running</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="Trail">Trail</option>
            </select>

            <button
              type="button"
              onClick={handleAutoReplenish}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F04E2A] px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-lg shadow-[#F04E2A]/30 transition-all hover:bg-[#D94120]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Auto-Replenish Low Stock</span>
            </button>
          </div>
        </div>

        {/* Legend Pills */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-4 text-[11px] text-neutral-300">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Healthy (15+ pairs)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Low Stock (1–14 pairs)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Out of Stock (0)
          </span>
        </div>

        {toast && (
          <div className="relative z-10 mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200">
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Heatmap Table */}
      <main className="flex-1 p-6">
        <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-[#F8F8F9] text-[10px] font-bold tracking-[0.1em] text-neutral-500 uppercase">
                  <th className="px-5 py-4">SILHOUETTE / SKU</th>
                  {MATRIX_SIZES.map((size) => (
                    <th key={size} className="px-2 py-4 text-center font-mono">
                      {size}
                    </th>
                  ))}
                  <th className="px-5 py-4 text-right">TOTAL</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-neutral-100">
                {filteredRows.map((row) => {
                  const rowTotal = MATRIX_SIZES.reduce(
                    (sum, size) => sum + (row.stockBySize[size] ?? 0),
                    0
                  );

                  return (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-neutral-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={row.image}
                            alt={row.name}
                            className="h-11 w-11 shrink-0 rounded-xl bg-[#F4F4F5] object-cover shadow-2xs"
                          />
                          <div>
                            <p className="font-bold text-neutral-950">
                              {row.name}
                            </p>
                            <p className="font-mono text-[10px] text-neutral-400">
                              {row.sku} • {row.category}
                            </p>
                          </div>
                        </div>
                      </td>

                      {MATRIX_SIZES.map((size) => {
                        const qty = row.stockBySize[size] ?? 0;
                        return (
                          <td key={size} className="px-1.5 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleCellRestock(row.id, size)}
                              title={`Click to add +10 pairs to ${row.name} (${size})`}
                              className={`group relative mx-auto flex h-9 w-12 items-center justify-center rounded-xl border font-mono text-xs font-bold transition-all ${getCellStyle(
                                qty
                              )}`}
                            >
                              <span className="group-hover:hidden">{qty}</span>
                              <span className="hidden items-center gap-0.5 text-[10px] group-hover:inline-flex">
                                <Plus className="h-2.5 w-2.5" />
                                10
                              </span>
                            </button>
                          </td>
                        );
                      })}

                      <td className="px-5 py-4 text-right font-mono text-xs font-bold text-neutral-950">
                        {rowTotal}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}
