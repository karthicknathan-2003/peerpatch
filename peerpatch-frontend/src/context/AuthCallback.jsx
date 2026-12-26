import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from './AuthContext';

/**
 * Handles the redirect after a successful GitHub login.
 * Extracts the JWT from the URL, completes authentication, and redirects to the board.
 */
export default function AuthCallbackPage() {
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();
  const handled = useRef(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
    // Remove the token from the URL once it has been extracted.
    window.history.replaceState(null, '', window.location.pathname);

    if (!token) { setError('This sign-in link is invalid or has expired.'); return; }

    loginWithToken(token).then((u) => {
      if (u) navigate('/board', { replace: true });
      else setError('We could not load your account. Please try again.');
    });
  }, [loginWithToken, navigate]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-4">
      {error ? (
        <div className="glass-card p-8 max-w-sm w-full text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
          <p className="text-sm text-zinc-300">{error}</p>
          <Button onClick={() => navigate('/login', { replace: true })}
            className="w-full bg-brand-gradient hover:opacity-90 text-white">
            Back to sign in
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-3 text-zinc-400">
          <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
          <span>Signing you in…</span>
        </div>
      )}
    </div>
  );
}