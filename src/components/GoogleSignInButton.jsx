import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

export default function GoogleSignInButton({
  label = 'Continue with Google',
  onCredential,
  onError,
  disabled = false,
}) {
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const wrapperRef = useRef(null);
  const gisBtnRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onCredentialRef.current = onCredential;
    onErrorRef.current = onError;
  }, [onCredential, onError]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    let cancelled = false;
    const init = () => {
      if (cancelled || !window.google?.accounts?.id || !gisBtnRef.current) return false;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response?.credential) {
            onErrorRef.current?.('Google did not return a valid credential.');
            return;
          }
          setBusy(true);
          try {
            await onCredentialRef.current?.(response.credential);
          } catch (err) {
            onErrorRef.current?.(err?.message || 'Google sign-in failed.');
          } finally {
            setBusy(false);
          }
        },
        auto_select: false,
      });

      const measuredWidth = Math.round(wrapperRef.current?.offsetWidth || 320);
      const btnWidth = Math.max(200, Math.min(400, measuredWidth));

      gisBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(gisBtnRef.current, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: btnWidth,
      });
      setReady(true);
      return true;
    };

    if (!init()) {
      let attempts = 0;
      const timer = setInterval(() => {
        attempts += 1;
        if (init() || attempts >= 60) clearInterval(timer);
      }, 200);
      return () => {
        cancelled = true;
        clearInterval(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const handleFallbackClick = () => {
    if (!GOOGLE_CLIENT_ID) {
      onErrorRef.current?.('Google Sign-In needs VITE_GOOGLE_CLIENT_ID configured in your .env and Vercel Environment Variables.');
      return;
    }
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      onErrorRef.current?.('Google Sign-In script is still loading. Please try again in a moment.');
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* Visible custom dark-theme button */}
      <button
        type="button"
        disabled={disabled || busy}
        onClick={handleFallbackClick}
        className="w-full rounded-xl border border-white/12 bg-white/[0.03] hover:bg-white/[0.07] hover:border-white/25 text-[#FFF0EB] text-sm font-medium py-3 px-4 transition-all duration-200 inline-flex items-center justify-center gap-2.5 disabled:opacity-60"
      >
        {busy ? <Loader2 size={15} className="animate-spin text-[#FF6B4A]" /> : <GoogleIcon />}
        <span>{busy ? 'Signing in with Google…' : label}</span>
      </button>

      {/* Always-mounted official GIS overlay so the ref exists on first render (no refresh needed) */}
      {GOOGLE_CLIENT_ID && (
        <div
          ref={gisBtnRef}
          aria-hidden="true"
          className={`absolute inset-0 overflow-hidden opacity-[0.001] cursor-pointer flex items-center justify-center ${
            ready && !busy && !disabled ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        />
      )}
    </div>
  );
}
