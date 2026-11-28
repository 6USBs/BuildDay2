import { useEffect, useRef, useState } from 'react';
import { api, PracticeApiError } from './api';

export function usePracticeSession(setBusy: (busy: boolean) => void) {
  const sessionId = useRef<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    function onPageHide(event: PageTransitionEvent) {
      if (!event.persisted && sessionId.current) void api.discard(sessionId.current).catch(() => {});
    }
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      if (sessionId.current) void api.discard(sessionId.current).catch(() => {});
    };
  }, []);

  async function run(action: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
      setExpired(false);
    } catch (failure) {
      if (failure instanceof PracticeApiError && failure.status === 410) setExpired(true);
      setError(
        failure instanceof TypeError
          ? 'The practice server is unavailable. Please try again.'
          : failure instanceof Error
            ? failure.message
            : 'Please try again.',
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function currentSession() {
    if (!sessionId.current) throw new Error('This practice session expired. Restart the journey.');
    return sessionId.current;
  }

  return {
    code,
    error,
    expired,
    setError,
    begin: (journey: 'bank' | 'phone' | 'account-creation', onReady: () => void) =>
      run(async () => {
        const result = await api.beginVerification(journey);
        sessionId.current = result.sessionId;
        setCode(result.code);
        onReady();
      }),
    resend: (onReady: () => void) =>
      run(async () => {
        const result = await api.resend(currentSession());
        setCode(result.code);
        onReady();
      }),
    verify: (value: string, onReady: () => void) =>
      run(async () => {
        await api.verify(currentSession(), value);
        sessionId.current = null;
        setCode('');
        onReady();
      }),
  };
}
