import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Mail, Lock, Phone, MapPin, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import GoogleSignInButton from '../components/GoogleSignInButton';

const RegisterPage = () => {
  const { register, loading } = useAuth();
  const { isAr } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: 'Cairo',
    password: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    try {
      await register(form);
      navigate(redirectTo || '/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-14">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-rose-border luxury-shadow-lg overflow-hidden">
        <div className="bg-burgundy-primary text-white px-8 py-7 text-center">
          <span className="text-[11px] tracking-[4px] uppercase text-gold-accent block mb-1">
            Hojayira Scents
          </span>
          <h1 className="font-serif text-3xl font-bold">Join the Maison</h1>
          <p className="text-xs text-[#D6BDC2] mt-1">Create your private account for bespoke ordering & tracking</p>
        </div>

        <div className="p-8 space-y-5">
          {redirectTo === '/checkout' && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold text-center">
              {isAr
                ? 'أنشئ حسابك مجاناً في خطوة واحدة لإتمام طلبك ومتابعة الشحنة.'
                : 'Create your free account to complete and track your order.'}
            </div>
          )}
          <GoogleSignInButton onError={setError} redirectTo={redirectTo} />

          <div className="relative flex items-center justify-center">
            <div className="border-t border-rose-border w-full" />
            <span className="bg-white px-3 text-[11px] uppercase tracking-wider text-ink-muted whitespace-nowrap">
              or register with email
            </span>
            <div className="border-t border-rose-border w-full" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink-dark mb-1.5">Full Name *</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Nourhan Ahmed"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-dark mb-1.5">Phone Number *</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="01012345678"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-dark mb-1.5">Email Address *</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="nourhan@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink-dark mb-1.5">City</label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                >
                  <option value="Cairo">Cairo</option>
                  <option value="Giza">Giza</option>
                  <option value="Alexandria">Alexandria</option>
                  <option value="Mansoura">Mansoura</option>
                  <option value="Other">Other Governorate</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-dark mb-1.5">Default Address</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Street / District"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-dark mb-1.5">Password * (min 6 chars)</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-burgundy-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-burgundy-dark transition disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Create Account'} <ArrowRight size={16} />
            </button>
          </form>

          <p className="text-center text-xs text-ink-muted">
            Already have an account?{' '}
            <Link
              to={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login'}
              className="text-burgundy-primary font-bold underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
