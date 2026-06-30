import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../services/api';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast';
import {
  Plus, RefreshCw, Trash2, Edit2, Copy, Key,
  AlertCircle, CheckCircle, Users
} from 'lucide-react';

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function StatusBadge({ status }) {
  if (status === 'active')    return <span className="badge-active">Faol</span>;
  if (status === 'expired')   return <span className="badge-expired">⚠ Tugadi</span>;
  if (status === 'suspended') return <span className="badge-suspended">To'xtatilgan</span>;
  return <span className="text-slate-400 text-xs">{status}</span>;
}

const EMPTY = { username: '', password: '', store_name: '', phone: '', duration_days: 30 };

export default function AdminDashboard() {
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [newKey, setNewKey] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getOwners();
      setOwners(data);
    } catch { toast.error('Xato'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  function openAdd() { setForm(EMPTY); setModal('add'); setNewKey(null); }
  function openEdit(o) { setSelected(o); setForm({ store_name: o.store_name, phone: o.phone || '', password: '' }); setModal('edit'); }
  function openKey(o) { setSelected(o); setForm({ duration_days: o.license_duration_days || 30 }); setModal('key'); setNewKey(null); }

  async function handleAdd(e) {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await adminApi.createOwner(form);
      setNewKey(data.license_key);
      toast.success("Magazin egasi qo'shildi");
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Xato'); }
    finally { setSaving(false); }
  }

  async function handleEdit(e) {
    e.preventDefault(); setSaving(true);
    try {
      await adminApi.updateOwner(selected.id, form);
      toast.success('Yangilandi'); setModal(null); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Xato'); }
    finally { setSaving(false); }
  }

  async function handleRegen(e) {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await adminApi.regenerateKey(selected.id, { duration_days: parseInt(form.duration_days) });
      setNewKey(data.license_key);
      toast.success('Yangi kalit yaratildi'); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Xato'); }
    finally { setSaving(false); }
  }

  async function handleDelete(o) {
    if (!confirm(`"${o.store_name}" ni o'chirasizmi?`)) return;
    try { await adminApi.deleteOwner(o.id); toast.success("O'chirildi"); load(); }
    catch { toast.error('Xato'); }
  }

  function copyKey(key) { navigator.clipboard.writeText(key); toast.success('Nusxalandi!'); }

  const expired = owners.filter(o => o.status === 'expired');
  const active  = owners.filter(o => o.status === 'active');

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between" style={{ animation: 'fadeInUp 0.3s ease both' }}>
          <div>
            <h1 className="text-2xl font-bold text-white">Magazin Egalari</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {owners.length} ta jami · {active.length} ta faol
              {expired.length > 0 && <span className="text-red-400 ml-1">· {expired.length} ta muddati tugagan</span>}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="btn-ghost w-9 h-9 p-0 flex items-center justify-center">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
            <button onClick={openAdd} className="btn-primary">
              <Plus size={16} /> Qo'shish
            </button>
          </div>
        </div>

        {/* Expired alert */}
        {expired.length > 0 && (
          <div className="rounded-xl p-4 flex items-start gap-3" style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.25)',
            animation: 'fadeInUp 0.4s ease both',
          }}>
            <AlertCircle size={18} className="text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-red-300 font-semibold text-sm">Muddati tugagan litsenziyalar!</p>
              <p className="text-red-400 text-xs mt-0.5">
                {expired.map(o => o.store_name).join(', ')} — yangi kalit yarating.
              </p>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="card overflow-hidden p-0" style={{ animation: 'fadeInUp 0.5s ease both' }}>
          <div className="absolute inset-x-0 top-0 h-px"
            style={{ background: 'linear-gradient(90deg,transparent,rgba(139,92,246,0.5),transparent)' }} />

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
                    {['Magazin', 'Login', 'Holat', 'Litsenziya kaliti', 'Tugaydi', 'Amallar'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {owners.map(o => (
                    <tr key={o.id} className="table-row"
                      style={{ background: o.status === 'expired' ? 'rgba(239,68,68,0.04)' : undefined }}>
                      <td className="px-4 py-3 font-semibold text-white">{o.store_name}</td>
                      <td className="px-4 py-3 text-slate-400 font-mono text-xs">@{o.username}</td>
                      <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                      <td className="px-4 py-3">
                        {o.license_key ? (
                          <div className="flex items-center gap-2">
                            <code className="text-xs font-mono px-2 py-1 rounded-lg"
                              style={{ background: 'rgba(245,158,11,0.1)', color: '#FCD34D', border: '1px solid rgba(245,158,11,0.2)' }}>
                              {o.license_key}
                            </code>
                            <button onClick={() => copyKey(o.license_key)}
                              className="text-slate-600 hover:text-slate-300 transition-colors">
                              <Copy size={12} />
                            </button>
                          </div>
                        ) : <span className="text-slate-600">—</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{fmtDate(o.license_expires_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <ActionBtn icon={Edit2} title="Tahrirlash" color="#60A5FA" onClick={() => openEdit(o)} />
                          <ActionBtn icon={Key}   title="Yangi kalit" color="#FCD34D" onClick={() => openKey(o)} />
                          <ActionBtn icon={Trash2} title="O'chirish" color="#F87171" onClick={() => handleDelete(o)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!owners.length && (
                    <tr>
                      <td colSpan={6} className="text-center py-16">
                        <Users size={32} className="text-slate-700 mx-auto mb-3" />
                        <p className="text-slate-600">Hali magazin egalari qo'shilmagan</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* ADD MODAL */}
      {modal === 'add' && (
        <GlassModal title="Yangi Magazin Egasi" onClose={() => setModal(null)}>
          {newKey ? (
            <div className="text-center space-y-5 py-2">
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                style={{ background: 'rgba(16,185,129,0.15)', border: '2px solid rgba(16,185,129,0.3)' }}>
                <CheckCircle size={30} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-white font-bold text-lg">Muvaffaqiyatli qo'shildi!</p>
                <p className="text-slate-500 text-sm mt-1">Litsenziya kalitini saqlang va magazinchiga bering</p>
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <code className="text-amber-400 font-mono text-base flex-1 text-center tracking-widest">{newKey}</code>
                <button onClick={() => copyKey(newKey)} className="text-slate-500 hover:text-amber-400 transition-colors">
                  <Copy size={16} />
                </button>
              </div>
              <p className="text-xs text-slate-600">Bu kalitni birinchi kirishda foydalanadi</p>
              <button onClick={() => setModal(null)} className="btn-primary w-full">Yopish</button>
            </div>
          ) : (
            <form onSubmit={handleAdd} className="space-y-4">
              <Field label="Magazin nomi" required>
                <input className="input" value={form.store_name}
                  onChange={e => setForm(p => ({...p, store_name: e.target.value}))} required />
              </Field>
              <Field label="Login" required>
                <input className="input" value={form.username}
                  onChange={e => setForm(p => ({...p, username: e.target.value}))} required />
              </Field>
              <Field label="Parol" required>
                <input className="input" type="password" value={form.password}
                  onChange={e => setForm(p => ({...p, password: e.target.value}))} required />
              </Field>
              <Field label="Telefon">
                <input className="input" value={form.phone}
                  onChange={e => setForm(p => ({...p, phone: e.target.value}))} />
              </Field>
              <Field label="Litsenziya muddati (kun)" required>
                <input className="input" type="number" min="1" value={form.duration_days}
                  onChange={e => setForm(p => ({...p, duration_days: e.target.value}))} required />
              </Field>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setModal(null)} className="btn-ghost flex-1">Bekor</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saqlanmoqda...' : "Qo'shish"}
                </button>
              </div>
            </form>
          )}
        </GlassModal>
      )}

      {/* EDIT MODAL */}
      {modal === 'edit' && selected && (
        <GlassModal title={`Tahrirlash: ${selected.store_name}`} onClose={() => setModal(null)}>
          <form onSubmit={handleEdit} className="space-y-4">
            <Field label="Magazin nomi">
              <input className="input" value={form.store_name}
                onChange={e => setForm(p => ({...p, store_name: e.target.value}))} />
            </Field>
            <Field label="Telefon">
              <input className="input" value={form.phone}
                onChange={e => setForm(p => ({...p, phone: e.target.value}))} />
            </Field>
            <Field label="Yangi parol (ixtiyoriy)">
              <input className="input" type="password" value={form.password}
                placeholder="O'zgartirmasangiz bo'sh qoldiring"
                onChange={e => setForm(p => ({...p, password: e.target.value}))} />
            </Field>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setModal(null)} className="btn-ghost flex-1">Bekor</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        </GlassModal>
      )}

      {/* REGEN KEY MODAL */}
      {modal === 'key' && selected && (
        <GlassModal title={`Yangi Kalit: ${selected.store_name}`} onClose={() => setModal(null)}>
          {newKey ? (
            <div className="text-center space-y-5 py-2">
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                style={{ background: 'rgba(245,158,11,0.15)', border: '2px solid rgba(245,158,11,0.3)' }}>
                <Key size={28} className="text-amber-400" />
              </div>
              <p className="text-white font-bold">Yangi kalit yaratildi!</p>
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <code className="text-amber-400 font-mono text-base flex-1 text-center tracking-widest">{newKey}</code>
                <button onClick={() => copyKey(newKey)} className="text-slate-500 hover:text-amber-400 transition-colors">
                  <Copy size={16} />
                </button>
              </div>
              <button onClick={() => setModal(null)} className="btn-primary w-full">Yopish</button>
            </div>
          ) : (
            <form onSubmit={handleRegen} className="space-y-4">
              <div className="text-sm text-slate-400 rounded-xl p-3"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                Eski kalit o'chiriladi va yangi kalit yaratiladi. Magazinchi yangi kalitni kiritishi kerak bo'ladi.
              </div>
              <Field label="Yangi muddat (kun)">
                <input className="input" type="number" min="1" value={form.duration_days}
                  onChange={e => setForm(p => ({...p, duration_days: e.target.value}))} />
              </Field>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setModal(null)} className="btn-ghost flex-1">Bekor</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Yaratilmoqda...' : 'Yaratish'}
                </button>
              </div>
            </form>
          )}
        </GlassModal>
      )}
    </div>
  );
}

function ActionBtn({ icon: Icon, title, color, onClick }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', color: '#64748B' }}
      onMouseEnter={e => {
        e.currentTarget.style.background = `${color}18`;
        e.currentTarget.style.color = color;
        e.currentTarget.style.borderColor = `${color}30`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
        e.currentTarget.style.color = '#64748B';
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
      }}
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
          boxShadow: '0 25px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03)',
          animation: 'fadeInUp 0.25s ease both',
        }}>
        <div className="absolute inset-x-0 top-0 h-px"
          style={{ background: 'linear-gradient(90deg,transparent,rgba(139,92,246,0.6),transparent)' }} />
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h2 className="font-bold text-white">{title}</h2>
          <button onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500
                       hover:text-white hover:bg-white/10 transition-all text-lg leading-none">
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
