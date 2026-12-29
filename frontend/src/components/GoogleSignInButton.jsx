import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

export default function GoogleSignInButton({ text = 'signin_with', onSuccessRedirect }) {
  const { loginWithGoogle } = useAuth();
  const { toast } = useNotifications();
  const navigate = useNavigate();

  const btnRef = useRef(null);
  const [config, setConfig] = useState({ loading: true, configured: false, clientId: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .get('/auth/google/config')
      .then(({ data }) => {
        if (mounted) {
          setConfig({
            loading: false,
            configured: Boolean(data.configured),
            clientId: data.clientId || '',
          });
        }
      })
      .catch(() => {
        if (mounted) setConfig({ loading: false, configured: false, clientId: '' });
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!config.configured || !config.clientId) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !btnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: config.clientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setBusy(true);
          try {
            const user = await loginWithGoogle(response.credential);
            toast.success(`Signed in with Google as ${user.name}`);
            if (onSuccessRedirect) {
              onSuccessRedirect(user);
            } else if (['admin', 'librarian'].includes(user.role)) {
              navigate('/admin', { replace: true });
            } else {
              navigate('/dashboard', { replace: true });
            }
          } catch (err) {
            toast.error(err.message);
          } finally {
            setBusy(false);
          }
        },
      });
      btnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: 'outline',
        size: 'large',
        text,
        shape: 'pill',
        width: 340,
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const existingScript = document.getElementById('google-gsi-script');
    if (existingScript) {
      existingScript.addEventListener('load', initGoogle);
      return () => existingScript.removeEventListener('load', initGoogle);
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.head.appendChild(script);
  }, [config.configured, config.clientId, loginWithGoogle, navigate, onSuccessRedirect, text, toast]);

  if (config.loading) {
    return (
      <div className="h-11 w-full animate-pulse rounded-xl border border-beige-200 bg-beige-50" />
    );
  }

  if (!config.configured) {
    return (
      <div className="rounded-xl border border-beige-300 bg-beige-50 p-3.5 text-left">
        <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Google Sign-In (Original OAuth Only)</span>
        </div>
        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-navy-600">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass-600" />
          <span>
            Add your real <code className="font-mono font-semibold text-navy-900">GOOGLE_CLIENT_ID</code> in{' '}
            <code className="font-mono font-semibold text-navy-900">backend/.env</code> (with{' '}
            <code className="font-mono">http://localhost:5173</code> authorized in Google Cloud Console) to enable verified Google account sign-in.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div ref={btnRef} className={`flex justify-center ${busy ? 'pointer-events-none opacity-60' : ''}`} />
      {busy && <p className="mt-2 text-xs font-medium text-navy-500">Verifying Google account...</p>}
    </div>
  );
}
