import { useEffect, useRef, useState } from 'react';
import { api, PracticeApiError, type Delivery, type LiveChannel, type PracticeAccount } from './api';

export function usePracticeSession(setBusy: (busy: boolean) => void) {
  const sessionId = useRef<string | null>(null);
  const [liveChannel, setLiveChannel] = useState<LiveChannel>();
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
    liveChannel,
    error,
    expired,
    setError,
    begin: (journey: 'bank' | 'phone' | 'signup' | 'recovery', onReady: () => void) =>
      run(async () => {
        const result = await api.beginVerification(journey);
        sessionId.current = result.sessionId;
        setCode(result.code);
        onReady();
      }),
    beginShop: (password: string, onReady: () => void) =>
      run(async () => {
        const result = await api.beginShop(password);
        sessionId.current = result.sessionId;
        setCode(result.code);
        onReady();
      }),
    shopSignIn: (password: string, onReady: () => void) =>
      run(async () => {
        const result = await api.shopSignIn(currentSession(), password);
        setCode(result.code);
        onReady();
      }),
    shopRecover: (onReady: () => void) =>
      run(async () => {
        const result = await api.shopRecover(currentSession());
        setCode(result.code);
        onReady();
      }),
    shopReset: (password: string, onReady: () => void) =>
      run(async () => {
        await api.shopReset(currentSession(), password);
        onReady();
      }),
    changeDelivery: (delivery: Delivery, onReady: () => void) =>
      run(async () => {
        const result = await api.changeDelivery(currentSession(), delivery);
        setCode('code' in result ? result.code : '');
        setLiveChannel('delivery' in result ? result.delivery : undefined);
        onReady();
      }),
    beginMfa: (onReady: (account: PracticeAccount) => void) =>
      run(async () => {
        const result = await api.beginMfa();
        sessionId.current = result.sessionId;
        onReady(result.account);
      }),
    createAccount: (password: string, onReady: () => void) =>
      run(async () => {
        const result = await api.createAccount(password);
        sessionId.current = result.sessionId;
        onReady();
      }),
    signIn: (password: string, onReady: () => void) =>
      run(async () => {
        const result = await api.signIn(currentSession(), password);
        setCode(result.code);
        onReady();
      }),
    resend: (onReady: () => void) =>
      run(async () => {
        const result = await api.resend(currentSession());
        setCode(result.code);
        onReady();
      }),
    verify: (value: string, onReady: () => void, keepSession = false) =>
      run(async () => {
        await api.verify(currentSession(), value);
        if (!keepSession) sessionId.current = null;
        setLiveChannel(undefined);
        setCode('');
        onReady();
      }),
    reset: () => {
      const id = sessionId.current;
      sessionId.current = null;
      setLiveChannel(undefined);
      setCode('');
      setError('');
      setExpired(false);
      if (id) void api.discard(id).catch(() => {});
    },
  };
}
