import { useState, useEffect } from 'react';
import { statsApi } from '../services/api';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ShoppingCart, TrendingUp, DollarSign, Package } from 'lucide-react';

function fmt(n) {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(n || 0));
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-3 text-sm"
      style={{ background: 'rgba(15,12,40,0.95)', border: '1px solid rgba(139,92,246,0.25)', backdropFilter: 'blur(8px)' }}>
      <p className="text-slate-400 mb-2 text-xs">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-semibold">
          {p.dataKey === 'revenue' ? 'Daromad' : 'Foyda'}: {fmt(p.value)} so'm
        </p>
      ))}
    </div>
  );
};

export default function OwnerDashboard() {
  const [overview, setOverview] = useState(null);
  const [daily, setDaily] = useState([]);
  const [top, setTop] = useState([]);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      statsApi.overview(),
      statsApi.daily(days),
      statsApi.topProducts({ days, limit: 5 }),
    ]).then(([ov, dl, tp]) => {
      setOverview(ov.data);
      setDaily(dl.data);
      setTop(tp.data);
    }).finally(() => setLoading(false));
  }, [days]);

  if (loading) return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'rgba(139,92,246,0.4)', borderTopColor: 'transparent' }} />
      </main>
    </div>
  );

  const maxRevenue = Math.max(...daily.map(d => d.revenue || 0), 1);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between" style={{ animation: 'fadeInUp 0.3s ease both' }}>
          <div>
            <h1 className="text-2xl font-bold text-white">Bosh Sahifa</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <select
            value={days}
            onChange={e => setDays(Number(e.target.value))}
            className="input w-auto text-sm px-3 py-2"
          >
            <option value={7}>7 kun</option>
            <option value={30}>30 kun</option>
            <option value={90}>90 kun</option>
          </select>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Bugungi Sotuvlar"
            value={overview?.today.sales_count || 0}
            sub="ta sotuv bugun"
            icon={ShoppingCart} color="purple" />
          <StatCard title="Bugungi Daromad"
            value={`${fmt(overview?.today.revenue)} so'm`}
            sub="jami tushum"
            icon={DollarSign} color="cyan" />
          <StatCard title="Bugungi Foyda"
            value={`${fmt(overview?.today.profit)} so'm`}
            sub="sof foyda"
            icon={TrendingUp} color="green" />
          <StatCard title="Ombordagi Mahsulot"
            value={`${overview?.warehouse.total_products || 0} ta`}
            sub={`${fmt(overview?.warehouse.warehouse_value)} so'm qiymat`}
            icon={Package} color="amber" />
        </div>

        {/* Info row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Monthly */}
          <div className="card">
            <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
              style={{ background: 'linear-gradient(90deg,transparent,rgba(139,92,246,0.5),transparent)' }} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-4">Bu oy</p>
            <div className="space-y-3">
              <Row label="Daromad" value={`${fmt(overview?.monthly.revenue)} so'm`} color="#A855F7" />
              <Row label="Sof foyda" value={`${fmt(overview?.monthly.profit)} so'm`} color="#10B981" />
              <Row label="Sotuvlar" value={`${overview?.monthly.sales_count || 0} ta`} color="#06B6D4" />
            </div>
          </div>

          {/* All time */}
          <div className="card">
            <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
              style={{ background: 'linear-gradient(90deg,transparent,rgba(6,182,212,0.5),transparent)' }} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-4">Umumiy</p>
            <div className="space-y-3">
              <Row label="Jami sotuvlar" value={`${overview?.all_time.total_sales || 0} ta`} color="#06B6D4" />
              <Row label="Jami daromad" value={`${fmt(overview?.all_time.revenue)} so'm`} color="#A855F7" />
              <Row label="Jami foyda" value={`${fmt(overview?.all_time.profit)} so'm`} color="#10B981" />
            </div>
          </div>

          {/* Warehouse */}
          <div className="card">
            <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
              style={{ background: 'linear-gradient(90deg,transparent,rgba(245,158,11,0.5),transparent)' }} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-4">Omborxona</p>
            <div className="space-y-3">
              <Row label="Mahsulot turlari" value={`${overview?.warehouse.total_products || 0} ta`} color="#F59E0B" />
              <Row label="Ombor qiymati" value={`${fmt(overview?.warehouse.warehouse_value)} so'm`} color="#F59E0B" />
            </div>
            <div className="mt-4 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-xs text-slate-600">Tan narx bilan hisoblangan</p>
            </div>
          </div>
        </div>

        {/* Area chart */}
        <div className="card">
          <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
            style={{ background: 'linear-gradient(90deg,transparent,rgba(139,92,246,0.4),transparent)' }} />
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-white">Daromad va Foyda</h2>
            <span className="text-xs text-slate-500 flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ background: '#8B5CF6' }} />
                Daromad
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ background: '#10B981' }} />
                Foyda
              </span>
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={daily} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <defs>
                <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradProf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }}
                tickFormatter={d => d?.slice(5)} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 10 }}
                tickFormatter={v => `${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#8B5CF6" fill="url(#gradRev)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="profit" stroke="#10B981" fill="url(#gradProf)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top products */}
        {top.length > 0 && (
          <div className="card">
            <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
              style={{ background: 'linear-gradient(90deg,transparent,rgba(6,182,212,0.4),transparent)' }} />
            <h2 className="font-bold text-white mb-5">Eng Ko'p Sotilgan ({days} kun)</h2>
            <div className="space-y-3">
              {top.map((p, i) => {
                const pct = Math.round((p.total_revenue / (top[0]?.total_revenue || 1)) * 100);
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                      style={{
                        background: i === 0 ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.05)',
                        color: i === 0 ? '#F59E0B' : '#64748B',
                        border: `1px solid ${i === 0 ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.06)'}`,
                      }}>
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-1">
                        <p className="text-sm text-white truncate font-medium">{p.product_name}</p>
                        <p className="text-xs text-slate-500 shrink-0 ml-2">{p.total_qty} ta</p>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                        <div className="h-1.5 rounded-full transition-all duration-700"
                          style={{
                            width: `${pct}%`,
                            background: i === 0
                              ? 'linear-gradient(90deg,#7C3AED,#06B6D4)'
                              : 'rgba(139,92,246,0.5)',
                          }} />
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-white">{fmt(p.total_revenue)} so'm</p>
                      <p className="text-xs text-emerald-400">{fmt(p.total_profit)} foyda</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Row({ label, value, color }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-slate-500 text-sm">{label}</span>
      <span className="font-semibold text-sm" style={{ color }}>{value}</span>
    </div>
  );
}
