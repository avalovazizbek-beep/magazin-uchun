import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Eye, EyeOff, Lock, User, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const PIN_KEYS = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

export default function StoreOwnerLogin() {
  const [step, setStep] = useState('password');
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [tempToken, setTempToken] = useState('');
  const [isSetup, setIsSetup] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handlePassword(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authApi.ownerPasswordLogin(form);
      if (data.needsLicense) {
        toast.error('Litsenziya kaliti kiritilmagan');
        navigate('/activate', { state: { token: data.token } });
        return;
      }
      setTempToken(data.token);
      if (data.needsPin) {
        setIsSetup(true);
        setStep('setup');
      } else {
        setStep('pin');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xato yuz berdi');
    } finally {
      setLoading(false);
    }
  }

  function pressKey(key) {
    if (key === '⌫') {
      if (isSetup && step === 'confirm') setConfirmPin(p => p.slice(0, -1));
      else setPin(p => p.slice(0, -1));
      return;
    }
    if (key === '') return;
    if (isSetup) {
      if (step === 'setup' && pin.length < 4) setPin(p => p + key);
      else if (step === 'confirm' && confirmPin.length < 4) setConfirmPin(p => p + key);
    } else {
      if (pin.length < 4) setPin(p => p + key);
    }
  }

  async function handlePin() {
    if (pin.length < 4) return toast.error('4 raqam kiriting');
    setLoading(true);
    try {
      const { data } = await authApi.ownerPinLogin({ token: tempToken, pin });
      login(data.token, data.user);
      toast.success('Xush kelibsiz!');
      navigate('/dashboard');
    } catch (err) {
      setPin('');
      toast.error(err.response?.data?.message || 'Noto\'g\'ri PIN');
    } finally {
      setLoading(false);
    }
  }

  async function handleSetupPin() {
    if (step === 'setup') {
      if (pin.length < 4) return toast.error('4 raqam kiriting');
      setStep('confirm');
      return;
    }
    if (confirmPin.length < 4) return toast.error('4 raqam kiriting');
    if (pin !== confirmPin) {
      setConfirmPin('');
      return toast.error('PIN mos kelmadi');
    }
    setLoading(true);
    try {
      const { data } = await authApi.setupPin({ token: tempToken, pin });
      login(data.token, data.user);
      toast.success('PIN o\'rnatildi!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xato');
    } finally {
      setLoading(false);
    }
  }

  const currentPin = isSetup && step === 'confirm' ? confirmPin : pin;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.07), transparent 70%)' }} />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.07), transparent 70%)' }} />

      <div className="w-full max-w-sm relative z-10" style={{ animation: 'fadeInUp 0.5s ease both' }}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4 relative"
            style={{
              background: 'linear-gradient(135deg, #06B6D4, #7C3AED)',
              boxShadow: '0 8px 32px rgba(6,182,212,0.4)',
            }}>
            <Store size={36} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">Magazin</h1>
          <p className="text-slate-500 text-sm">Skaner tizimiga kirish</p>
        </div>

        <div className="card-glow p-8">
          <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.5), transparent)' }} />

          {step === 'password' && (
            <form onSubmit={handlePassword} className="space-y-5">
              <div>
                <label className="label">Foydalanuvchi nomi</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-3 text-slate-500" />
                  <input className="input pl-10" placeholder="username"
                    value={form.username}
                    onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required />
                </div>
              </div>
              <div>
                <label className="label">Parol</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-3 text-slate-500" />
                  <input className="input pl-10 pr-10"
                    type={showPass ? 'text' : 'password'} placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
                  <button type="button" className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors"
                    onClick={() => setShowPass(p => !p)}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-cyan w-full py-3 text-base">
                {loading ? 'Tekshirilmoqda...' : (
                  <span className="flex items-center gap-2">Davom etish <ChevronRight size={16} /></span>
                )}
              </button>
            </form>
          )}

          {(step === 'pin' || step === 'setup' || step === 'confirm') && (
            <PinPad
              step={step}
              isSetup={isSetup}
              currentPin={currentPin}
              loading={loading}
              onKey={pressKey}
              onSubmit={isSetup ? handleSetupPin : handlePin}
              onBack={() => { setStep('password'); setPin(''); setConfirmPin(''); }}
            />
          )}
        </div>

        <p className="text-center text-slate-600 text-xs mt-5">
          Admin?{' '}
          <a href="/admin/login" className="text-violet-400 hover:text-violet-300 transition-colors">
            Admin panelga kirish
          </a>
        </p>
      </div>
    </div>
  );
}

function PinPad({ step, currentPin, loading, onKey, onSubmit, onBack }) {
  const titles = {
    pin:     { title: 'PIN kodingizni kiriting', sub: 'Tasdiqlash uchun 4 ta raqam' },
    setup:   { title: 'Yangi PIN o\'rnating',    sub: 'Bank kabi xavfsiz kirish' },
    confirm: { title: 'PIN ni tasdiqlang',       sub: 'Bir xil raqamlarni kiriting' },
  };
  const t = titles[step] || titles.pin;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-white font-semibold text-lg">{t.title}</p>
        <p className="text-slate-500 text-sm mt-1">{t.sub}</p>
      </div>

      <div className="flex justify-center gap-4">
        {[0,1,2,3].map(i => (
          <div key={i}
            className="w-4 h-4 rounded-full border-2 transition-all duration-200"
            style={{
              borderColor: i < currentPin.length ? '#7C3AED' : 'rgba(255,255,255,0.2)',
              background: i < currentPin.length
                ? 'linear-gradient(135deg, #7C3AED, #06B6D4)'
                : 'transparent',
              transform: i < currentPin.length ? 'scale(1.2)' : 'scale(1)',
              boxShadow: i < currentPin.length ? '0 0 8px rgba(124,58,237,0.6)' : 'none',
            }}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {PIN_KEYS.map((key, i) => (
          <button
            key={i}
            onClick={() => onKey(key)}
            disabled={key === '' || loading}
            className={`h-14 rounded-2xl text-xl font-semibold transition-all duration-150 active:scale-95 ${
              key === '' ? 'invisible' :
              key === '⌫' ? 'text-slate-400' : 'text-white'
            }`}
            style={{
              background: key === '' ? 'transparent' :
                key === '⌫' ? 'rgba(255,255,255,0.04)' :
                'rgba(255,255,255,0.06)',
              border: key === '' ? 'none' : '1px solid rgba(255,255,255,0.08)',
            }}
            onMouseEnter={e => {
              if (key !== '') e.currentTarget.style.background = 'rgba(124,58,237,0.2)';
            }}
            onMouseLeave={e => {
              if (key === '⌫') e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              else if (key !== '') e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            }}
          >
            {key}
          </button>
        ))}
      </div>

      <button onClick={onSubmit} disabled={loading || currentPin.length < 4} className="btn-primary w-full py-3">
        {loading ? 'Kutilmoqda...' :
          step === 'confirm' ? 'PIN saqlash' :
          step === 'setup' ? 'Davom etish' : 'Kirish'}
      </button>

      <button onClick={onBack} className="w-full text-center text-slate-500 text-sm hover:text-slate-300 transition-colors">
        ← Orqaga
      </button>
    </div>
  );
}
