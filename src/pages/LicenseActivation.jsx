import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Key, CheckCircle, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LicenseActivation() {
  const [licenseKey, setLicenseKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const tempToken = location.state?.token;

  function formatKey(v) {
    const raw = v.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 16);
    return raw.match(/.{1,4}/g)?.join('-') || raw;
  }

  async function handleActivate(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authApi.activateLicense({ token: tempToken, license_key: licenseKey });
      login(data.token, data.user);
      setDone(true);
      setTimeout(() => navigate('/dashboard'), 1800);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Noto\'g\'ri kalit');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(245,158,11,0.06), transparent 70%)' }} />

      <div className="w-full max-w-md relative z-10" style={{ animation: 'fadeInUp 0.5s ease both' }}>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4"
            style={{
              background: 'linear-gradient(135deg, #D97706, #F59E0B)',
              boxShadow: '0 8px 32px rgba(245,158,11,0.4)',
            }}>
            <Key size={36} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">Litsenziya</h1>
          <p className="text-slate-500 text-sm">Admindan olgan kalitingizni kiriting</p>
        </div>

        <div className="card-glow p-8">
          <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.5), transparent)' }} />

          {done ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                style={{ background: 'rgba(16,185,129,0.15)', border: '2px solid rgba(16,185,129,0.3)' }}>
                <CheckCircle size={32} className="text-emerald-400" />
              </div>
              <p className="text-white font-semibold text-lg">Muvaffaqiyatli faollashtirildi!</p>
              <p className="text-slate-400 text-sm">Bosh sahifaga yo'naltirilmoqda...</p>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-5">
              <div>
                <label className="label">Litsenziya kaliti</label>
                <input
                  className="input text-center text-lg tracking-widest font-mono"
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  value={licenseKey}
                  onChange={e => setLicenseKey(formatKey(e.target.value))}
                  maxLength={19}
                  required
                  style={{ letterSpacing: '0.15em' }}
                />
                <p className="text-xs text-slate-600 mt-1.5 text-center">
                  Format: XXXX-XXXX-XXXX-XXXX (harflar va raqamlar)
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || licenseKey.replace(/-/g,'').length < 16}
                className="w-full py-3 text-base font-semibold text-white rounded-xl transition-all duration-200"
                style={{
                  background: 'linear-gradient(135deg, #D97706, #F59E0B)',
                  boxShadow: '0 4px 15px rgba(245,158,11,0.35)',
                  opacity: (loading || licenseKey.replace(/-/g,'').length < 16) ? 0.5 : 1,
                }}
              >
                {loading ? 'Tekshirilmoqda...' : 'Faollashtirish'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-slate-600 text-xs mt-5">
          Kalitingiz yo'qmi?{' '}
          <span className="text-amber-400">Admin bilan bog'laning</span>
        </p>
      </div>
    </div>
  );
}
