import { useEffect, useState } from 'react';
import { saveTokens } from '@/lib/api';
import type { AuthTokens } from '@/types';

/**
 * Handles the redirect from the backend OAuth callback.
 *
 * The backend redirects to /auth/callback#access_token=...&refresh_token=...
 * We read the fragment (never sent to the server), store tokens, and navigate in.
 *
 * On error the backend sets ?error=... in the query string instead.
 */
export default function OAuthCallbackPage() {
  const [error, setError] = useState('');

  useEffect(() => {
    // Check for error in query string first
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) {
      setError(decodeURIComponent(err).replace(/_/g, ' '));
      setTimeout(() => window.location.replace('/auth/login'), 3000);
      return;
    }

    // Read tokens from URL hash fragment
    const hash = window.location.hash.slice(1);
    if (!hash) {
      setError('No authentication data received.');
      setTimeout(() => window.location.replace('/auth/login'), 3000);
      return;
    }

    const fragment = new URLSearchParams(hash);
    const accessToken  = fragment.get('access_token');
    const refreshToken = fragment.get('refresh_token');
    const expiresIn    = parseInt(fragment.get('expires_in') ?? '900', 10);
    const merchantRaw  = fragment.get('merchant');

    if (!accessToken || !refreshToken || !merchantRaw) {
      setError('Incomplete authentication data.');
      setTimeout(() => navigate('/auth/login'), 3000);
      return;
    }

    try {
      const merchant = JSON.parse(merchantRaw);
      const tokens: AuthTokens = { accessToken, refreshToken, expiresIn, merchant };
      saveTokens(tokens);

      // Clear the hash so tokens don't sit in browser history
      window.history.replaceState(null, '', window.location.pathname);

      // Hard navigate so AuthProvider reboots and picks up the saved tokens
      window.location.replace('/dashboard');
    } catch {
      setError('Failed to parse authentication response.');
      setTimeout(() => window.location.replace('/auth/login'), 3000);
    }
  }, []);

  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 text-center max-w-xs">
        {error ? (
          <>
            <div className="alert alert-error text-sm py-3 w-full">
              <span>{error}</span>
            </div>
            <p className="text-xs text-base-content/40">Redirecting to sign in…</p>
          </>
        ) : (
          <>
            <span className="loading loading-spinner loading-md text-primary" />
            <p className="text-sm text-base-content/50">Signing you in…</p>
          </>
        )}
      </div>
    </div>
  );
}
