import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.02 14.03c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.17H1.01A11.96 11.96 0 0 0 0 11.67c0 1.94.46 3.77 1.01 5.5l4.01-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.17l4.01 3.14C6 6.94 8.75 4.75 12 4.75Z"
    />
  </svg>
);

const GoogleSignInButton = ({ onError, redirectTo = '' }) => {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [showSetupHint, setShowSetupHint] = useState(false);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  if (clientId) {
    return (
      <div className="w-full flex justify-center">
        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              const userData = await googleLogin({ credential: credentialResponse.credential });
              if (redirectTo) {
                navigate(redirectTo);
              } else {
                navigate(userData.role === 'admin' ? '/admin' : '/profile');
              }
            } catch (err) {
              if (onError) onError(err.response?.data?.message || 'Google authentication failed');
            }
          }}
          onError={() => {
            if (onError) onError('Google Sign-In was cancelled or failed.');
          }}
          shape="pill"
          size="large"
          text="continue_with"
          width="360"
        />
      </div>
    );
  }

  // Clean fallback button when VITE_GOOGLE_CLIENT_ID is not yet pasted into frontend/.env
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setShowSetupHint((s) => !s)}
        className="w-full py-3 px-4 rounded-full border border-rose-border bg-white hover:bg-rose-bg text-ink-dark text-sm font-semibold flex items-center justify-center gap-3 transition luxury-shadow-sm"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      {showSetupHint && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
          <strong className="block mb-1">Google OAuth Client ID Required:</strong>
          Add your Google Client ID to{' '}
          <code className="bg-amber-100 px-1 rounded">frontend/.env</code> (
          <code className="bg-amber-100 px-1 rounded">VITE_GOOGLE_CLIENT_ID=...</code>) and{' '}
          <code className="bg-amber-100 px-1 rounded">backend/.env</code> (
          <code className="bg-amber-100 px-1 rounded">GOOGLE_CLIENT_ID=...</code>), then restart the dev server to enable the live Google Sign-In popup.
        </div>
      )}
    </div>
  );
};

export default GoogleSignInButton;
