import { useState, useEffect, useCallback } from 'react';
import { productApi } from '../services/api';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, RefreshCw, Package } from 'lucide-react';

const UNITS = [
  { value: 'piece', label: 'Dona' },
  { value: 'kg',    label: 'Kilogramm' },
  { value: 'litre', label: 'Litr' },
  { value: 'pack',  label: 'Paket/Quti' },
];

const EMPTY = { name: '', barcode: '', price: '', cost_price: '', quantity: '', unit_type: 'piece', category: '' };

function fmt(n) { return new Intl.NumberFormat('uz-UZ').format(Math.round(n || 0)); }
function unitLabel(v) { return UNITS.find(u => u.value === v)?.label || v; }

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  const load = useCallback(async (query = '') => {
    setLoading(true);
    try {
      const { data } = await productApi.getAll(query ? { q: query } : {});
      setProducts(data);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load('');
    productApi.getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  function openAdd() { setForm(EMPTY); setSelected(null); setModal('form'); }
  function openEdit(p) {
    setSelected(p);
    setForm({ name: p.name, barcode: p.barcode || '', price: p.price, cost_price: p.cost_price, quantity: p.quantity, unit_type: p.unit_type, category: p.category || '' });
    setModal('form');
  }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true);
    try {
      if (selected) { await productApi.update(selected.id, form); toast.success('Yangilandi'); }
      else { await productApi.create(form); toast.success("Qo'shildi"); }
      setModal(null); load(''); setQ('');
    } catch (err) { toast.error(err.response?.data?.message || 'Xato'); }
    finally { setSaving(false); }
  }

  async function handleDelete(p) {
    if (!confirm(`"${p.name}" ni o'chirasizmi?`)) return;
    try { await productApi.delete(p.id); toast.success("O'chirildi"); load(q); }
    catch { toast.error('Xato'); }
  }

  let barcodeBuffer = '';
  let barcodeTimer = null;
  function handleKeyDown(e) {
    if (modal === 'form') return;
    if (e.key === 'Enter' && barcodeBuffer.length > 3) {
      load(barcodeBuffer); setQ(barcodeBuffer); barcodeBuffer = '';
    } else if (e.key.length === 1) {
      barcodeBuffer += e.key;
      clearTimeout(barcodeTimer);
      barcodeTimer = setTimeout(() => { barcodeBuffer = ''; }, 200);
    }
  }

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modal]);

  const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= 5).length;
  const outOfStock = products.filter(p => p.quantity <= 0).length;

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between" style={{ animation: 'fadeInUp 0.3s ease both' }}>
          <div>
            <h1 className="text-2xl font-bold text-white">Mahsulotlar</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {products.length} ta mahsulot
              {outOfStock > 0 && <span className="text-red-400 ml-1">· {outOfStock} ta tugagan</span>}
              {lowStock > 0 && <span className="text-amber-400 ml-1">· {lowStock} ta kam qoldi</span>}
            </p>
          </div>
          <button onClick={openAdd} className="btn-primary">
            <Plus size={16} /> Qo'shish
          </button>
        </div>

        {/* Search */}
        <form onSubmit={e => { e.preventDefault(); load(q); }} className="flex gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-3 text-slate-500 pointer-events-none" />
            <input className="input pl-10" placeholder="Nomi yoki shtrix-kod bo'yicha qidirish..."
              value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <button type="submit" className="btn-ghost">Qidirish</button>
          <button type="button" onClick={() => { setQ(''); load(''); }} className="btn-ghost w-9 p-0 flex items-center justify-center">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </form>

        {/* Table */}
        <div className="card overflow-hidden p-0" style={{ animation: 'fadeInUp 0.5s ease both' }}>
          <div className="absolute inset-x-0 top-0 h-px"
            style={{ background: 'linear-gradient(90deg,transparent,rgba(6,182,212,0.5),transparent)' }} />

          {loading ? (
            <div className="flex justify-center items-center p-16">
              <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: 'rgba(139,92,246,0.4)', borderTopColor: 'transparent' }} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['Nomi','Shtrix-kod','Narxi','Tannarx','Miqdori','Birlik','Marja',''].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="table-row" style={{ opacity: p.quantity <= 0 ? 0.6 : 1 }}>
                      <td className="px-4 py-3 font-semibold text-white">{p.name}</td>
                      <td className="px-4 py-3">
                        <code className="text-xs font-mono text-slate-500">{p.barcode || '—'}</code>
                      </td>
                      <td className="px-4 py-3 font-semibold text-white">{fmt(p.price)}</td>
                      <td className="px-4 py-3 text-slate-500">{fmt(p.cost_price)}</td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${
                          p.quantity <= 0 ? 'text-red-400' :
                          p.quantity <= 5 ? 'text-amber-400' : 'text-white'
                        }`}>{p.quantity}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{unitLabel(p.unit_type)}</td>
                      <td className="px-4 py-3">
                        <span className="text-emerald-400 text-xs font-semibold">
                          {fmt(p.price - p.cost_price)} so'm
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <ActionBtn icon={Edit2} color="#60A5FA" title="Tahrirlash" onClick={() => openEdit(p)} />
                          <ActionBtn icon={Trash2} color="#F87171" title="O'chirish" onClick={() => handleDelete(p)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!products.length && (
                    <tr>
                      <td colSpan={8} className="text-center py-16">
                        <Package size={36} className="text-slate-700 mx-auto mb-3" />
                        <p className="text-slate-600">Mahsulot topilmadi</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* FORM MODAL */}
      {modal === 'form' && (
        <GlassModal
          title={selected ? 'Mahsulotni Tahrirlash' : "Yangi Mahsulot Qo'shish"}
          onClose={() => setModal(null)}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <Field label="Nomi" required>
              <input className="input" value={form.name}
                onChange={e => setForm(p => ({...p, name: e.target.value}))} required />
            </Field>
            <Field label="Shtrix-kod (ixtiyoriy)">
              <input className="input font-mono" placeholder="Skanerdan yoki qo'lda"
                value={form.barcode} onChange={e => setForm(p => ({...p, barcode: e.target.value}))} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Sotuv narxi (so'm)" required>
                <input className="input" type="number" min="0" step="0.01" value={form.price}
                  onChange={e => setForm(p => ({...p, price: e.target.value}))} required />
              </Field>
              <Field label="Tannarx (so'm)">
                <input className="input" type="number" min="0" step="0.01" value={form.cost_price}
                  onChange={e => setForm(p => ({...p, cost_price: e.target.value}))} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Miqdori">
                <input className="input" type="number" min="0" step="0.001" value={form.quantity}
                  onChange={e => setForm(p => ({...p, quantity: e.target.value}))} />
              </Field>
              <Field label="Birlik">
                <select className="input" value={form.unit_type}
                  onChange={e => setForm(p => ({...p, unit_type: e.target.value}))}>
                  {UNITS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Kategoriya">
              <input className="input" list="cats" value={form.category}
                placeholder="Oziq-ovqat, Ichimlik..."
                onChange={e => setForm(p => ({...p, category: e.target.value}))} />
              <datalist id="cats">{categories.map(c => <option key={c} value={c} />)}</datalist>
            </Field>
            {form.price && form.cost_price && (
              <div className="text-xs px-3 py-2 rounded-lg"
                style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', color: '#34D399' }}>
                Marja: {fmt(form.price - form.cost_price)} so'm
                ({form.price > 0 ? (((form.price - form.cost_price) / form.price) * 100).toFixed(1) : 0}%)
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setModal(null)} className="btn-ghost flex-1">Bekor</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        </GlassModal>
      )}
    </div>
  );
}

function ActionBtn({ icon: Icon, color, title, onClick }) {
  return (
    <button title={title} onClick={onClick}
      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', color: '#64748B' }}
      onMouseEnter={e => { e.currentTarget.style.background = `${color}18`; e.currentTarget.style.color = color; e.currentTarget.style.borderColor = `${color}30`; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#64748B'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
    >
      <Icon size={13} />
    </button>
  );
}

function GlassModal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md rounded-2xl relative overflow-hidden"
        style={{
          background: 'rgba(12,8,32,0.97)',
          border: '1px solid rgba(139,92,246,0.2)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
          animation: 'fadeInUp 0.25s ease both',
        }}>
        <div className="absolute inset-x-0 top-0 h-px"
          style={{ background: 'linear-gradient(90deg,transparent,rgba(6,182,212,0.6),transparent)' }} />
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h2 className="font-bold text-white">{title}</h2>
          <button onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-all text-lg leading-none">
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="label">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>
      {children}
    </div>
  );
}
