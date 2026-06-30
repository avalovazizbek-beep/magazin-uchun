import { useState, useEffect } from 'react';
import { statsApi } from '../services/api';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { TrendingUp, Package, AlertTriangle, DollarSign } from 'lucide-react';

function fmt(n) { return new Intl.NumberFormat('uz-UZ').format(Math.round(n || 0)); }

const PIE_COLORS = ['#8B5CF6','#06B6D4','#10B981','#F59E0B','#EF4444','#A855F7','#0891B2','#D97706'];

const GlassTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-3 text-sm"
      style={{ background: 'rgba(10,6,28,0.97)', border: '1px solid rgba(139,92,246,0.25)', backdropFilter: 'blur(8px)' }}>
      <p className="text-slate-400 mb-2 text-xs">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.fill || p.color }} className="font-semibold">
          {p.dataKey === 'revenue' ? 'Daromad' : p.dataKey === 'profit' ? 'Foyda' : p.name}: {fmt(p.value)} so'm
        </p>
      ))}
    </div>
  );
};

export default function StatisticsPage() {
  const [tab, setTab] = useState('daily');
  const [daily, setDaily] = useState([]);
  const [top, setTop] = useState([]);
  const [inventory, setInventory] = useState(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      statsApi.daily(days),
      statsApi.topProducts({ days, limit: 10 }),
      statsApi.inventory(),
    ]).then(([d, t, inv]) => {
      setDaily(d.data);
      setTop(t.data);
      setInventory(inv.data);
    }).finally(() => setLoading(false));
  }, [days]);

  const TABS = [
    { id: 'daily',     label: 'Kunlik hisobot' },
    { id: 'top',       label: 'Top mahsulotlar' },
    { id: 'inventory', label: 'Omborxona' },
  ];

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between" style={{ animation: 'fadeInUp 0.3s ease both' }}>
          <h1 className="text-2xl font-bold text-white">Statistika</h1>
          <select value={days} onChange={e => setDays(Number(e.target.value))} className="input w-auto text-sm px-3 py-2">
            <option value={7}>7 kun</option>
            <option value={30}>30 kun</option>
            <option value={90}>90 kun</option>
            <option value={365}>1 yil</option>
          </select>
        </div>

        {/* Summary cards */}
        {inventory && (
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard title="Jami mahsulotlar"
              value={`${inventory.summary.total_products} ta`}
              sub="omborda" icon={Package} color="purple" />
            <StatCard title="Ombor qiymati"
              value={`${fmt(inventory.summary.total_stock_value)} so'm`}
              sub="tannarxda" icon={DollarSign} color="amber" />
            <StatCard title="Potensial daromad"
              value={`${fmt(inventory.summary.total_potential_revenue)} so'm`}
              sub="sotuv narxida" icon={TrendingUp} color="green" />
            <StatCard title="Tugab qolgan"
              value={`${inventory.summary.out_of_stock} ta`}
              sub={`${inventory.summary.low_stock} ta kam qoldi`}
              icon={AlertTriangle} color="red" />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex-1 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              style={{
                background: tab === t.id ? 'linear-gradient(135deg,#7C3AED,#6D28D9)' : 'transparent',
                color: tab === t.id ? '#fff' : '#64748B',
                boxShadow: tab === t.id ? '0 4px 12px rgba(124,58,237,0.3)' : 'none',
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: 'rgba(139,92,246,0.4)', borderTopColor: 'transparent' }} />
          </div>
        ) : (
          <>
            {tab === 'daily' && (
              <div className="space-y-4">
                <div className="card">
                  <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
                    style={{ background: 'linear-gradient(90deg,transparent,rgba(139,92,246,0.5),transparent)' }} />
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-white">Daromad va Foyda</h2>
                    <div className="flex gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-1 rounded-full inline-block" style={{ background: '#8B5CF6' }} />
                        Daromad
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-1 rounded-full inline-block" style={{ background: '#10B981' }} />
                        Foyda
                      </span>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={daily} margin={{ top: 5, right: 5, bottom: 5, left: 0 }} barGap={2}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }}
                        tickFormatter={d => d?.slice(5)} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#475569', fontSize: 10 }}
                        tickFormatter={v => `${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                      <Tooltip content={<GlassTooltip />} />
                      <Bar dataKey="revenue" fill="#8B5CF6" radius={[4,4,0,0]} />
                      <Bar dataKey="profit"  fill="#10B981" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="card overflow-hidden p-0">
                  <div className="absolute inset-x-0 top-0 h-px"
                    style={{ background: 'linear-gradient(90deg,transparent,rgba(139,92,246,0.4),transparent)' }} />
                  <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <h2 className="font-bold text-white">Kunlik tafsilot</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          {['Sana','Sotuvlar','Daromad','Xarajat','Foyda','Marja %'].map(h => (
                            <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[...daily].reverse().map((d, i) => (
                          <tr key={i} className="table-row">
                            <td className="px-4 py-2.5 text-slate-400 text-xs font-mono">{d.date}</td>
                            <td className="px-4 py-2.5 text-white font-semibold">{d.sales_count}</td>
                            <td className="px-4 py-2.5 text-white">{fmt(d.revenue)} so'm</td>
                            <td className="px-4 py-2.5 text-slate-500">{fmt(d.cost)} so'm</td>
                            <td className="px-4 py-2.5 text-emerald-400 font-semibold">{fmt(d.profit)} so'm</td>
                            <td className="px-4 py-2.5 text-amber-400">
                              {d.revenue > 0 ? ((d.profit / d.revenue) * 100).toFixed(1) : 0}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === 'top' && (
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="card">
                  <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
                    style={{ background: 'linear-gradient(90deg,transparent,rgba(139,92,246,0.5),transparent)' }} />
                  <h2 className="font-bold text-white mb-4">Top Mahsulotlar</h2>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={top} dataKey="total_revenue" nameKey="product_name"
                        cx="50%" cy="50%" outerRadius={100} innerRadius={40}>
                        {top.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} opacity={0.85} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0];
                          return (
                            <div className="rounded-xl px-3 py-2 text-xs"
                              style={{ background: 'rgba(10,6,28,0.97)', border: `1px solid ${d.payload.fill}40` }}>
                              <p style={{ color: d.payload.fill }} className="font-bold mb-0.5">{d.name}</p>
                              <p className="text-slate-300">{fmt(d.value)} so'm</p>
                            </div>
                          );
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="card overflow-hidden p-0">
                  <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
                    style={{ background: 'linear-gradient(90deg,transparent,rgba(6,182,212,0.5),transparent)' }} />
                  <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <h2 className="font-bold text-white">Top 10 mahsulot</h2>
                  </div>
                  <div>
                    {top.map((p, i) => (
                      <div key={i} className="flex items-center gap-3 px-5 py-3 transition-colors"
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                          style={{
                            background: PIE_COLORS[i % PIE_COLORS.length] + '20',
                            color: PIE_COLORS[i % PIE_COLORS.length],
                            border: `1px solid ${PIE_COLORS[i % PIE_COLORS.length]}30`,
                          }}>
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white font-medium truncate">{p.product_name}</p>
                          <p className="text-xs text-slate-500">{Number(p.total_qty).toFixed(2)} ta · {p.sale_count} sotuv</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-white">{fmt(p.total_revenue)}</p>
                          <p className="text-xs text-emerald-400">{fmt(p.total_profit)} foyda</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'inventory' && inventory && (
              <div className="card overflow-hidden p-0">
                <div className="absolute inset-x-0 top-0 h-px"
                  style={{ background: 'linear-gradient(90deg,transparent,rgba(245,158,11,0.5),transparent)' }} />
                <div className="px-5 py-4 flex items-center justify-between"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <h2 className="font-bold text-white">Omborxona holati</h2>
                  <div className="flex gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full inline-block bg-red-500" />Tugagan
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full inline-block bg-amber-500" />Kam qoldi
                    </span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        {['Nomi','Shtrix-kod','Miqdori','Birlik','Narx','Tannarx','Marja','Ombor qiymati'].map(h => (
                          <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {inventory.products.map(p => (
                        <tr key={p.id} className="table-row"
                          style={{
                            background: p.quantity <= 0
                              ? 'rgba(239,68,68,0.05)'
                              : p.quantity <= 5
                              ? 'rgba(245,158,11,0.04)'
                              : undefined,
                          }}>
                          <td className="px-4 py-2.5 font-semibold text-white">{p.name}</td>
                          <td className="px-4 py-2.5">
                            <code className="text-xs font-mono text-slate-500">{p.barcode || '—'}</code>
                          </td>
                          <td className="px-4 py-2.5">
                            <span className={`font-bold ${
                              p.quantity <= 0 ? 'text-red-400' :
                              p.quantity <= 5 ? 'text-amber-400' : 'text-white'
                            }`}>{p.quantity}</span>
                          </td>
                          <td className="px-4 py-2.5 text-slate-500 text-xs">{p.unit_type}</td>
                          <td className="px-4 py-2.5 text-white">{fmt(p.price)}</td>
                          <td className="px-4 py-2.5 text-slate-500">{fmt(p.cost_price)}</td>
                          <td className="px-4 py-2.5 text-emerald-400">{fmt(p.margin)}</td>
                          <td className="px-4 py-2.5 font-semibold" style={{ color: '#FCD34D' }}>{fmt(p.stock_value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
