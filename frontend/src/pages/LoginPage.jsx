import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import GoogleSignInButton from '../components/GoogleSignInButton';

const LoginPage = () => {
  const { login, loading } = useAuth();
  const { isAr } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const userData = await login(email, password);
      if (redirectTo) {
        navigate(redirectTo);
      } else if (userData.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/profile');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-6 py-14">
      <div className="w-full max-w-md bg-white rounded-3xl border border-rose-border luxury-shadow-lg overflow-hidden">
        <div className="bg-burgundy-primary text-white px-8 py-7 text-center">
          <span className="text-[11px] tracking-[4px] uppercase text-gold-accent block mb-1">
            Hojayira Scents
          </span>
          <h1 className="font-serif text-3xl font-bold">Welcome Back</h1>
          <p className="text-xs text-[#D6BDC2] mt-1">Sign in to access your profile, wishlist & orders</p>
        </div>

        <div className="p-8 space-y-5">
          {redirectTo === '/checkout' && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold text-center">
              {isAr
                ? 'يرجى تسجيل الدخول أو إنشاء حساب لإتمام طلبك ومتابعته.'
                : 'Please sign in or create an account to complete and track your order.'}
            </div>
          )}
          {/* Google Login */}
          <GoogleSignInButton onError={setError} redirectTo={redirectTo} />

          <div className="relative flex items-center justify-center">
            <div className="border-t border-rose-border w-full" />
            <span className="bg-white px-3 text-[11px] uppercase tracking-wider text-ink-muted whitespace-nowrap">
              or with email
            </span>
            <div className="border-t border-rose-border w-full" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ink-dark mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@hojayira.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-dark mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-rose-border bg-rose-bg/50 focus:bg-white focus:border-burgundy-primary outline-none text-sm"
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
              {loading ? 'Signing In...' : 'Sign In'} <ArrowRight size={16} />
            </button>
          </form>

          <p className="text-center text-xs text-ink-muted">
            New to Hojayira Scents?{' '}
            <Link
              to={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : '/register'}
              className="text-burgundy-primary font-bold underline"
            >
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
