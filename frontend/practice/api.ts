import type { Journey } from "../journeys";

export class PracticeApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function request<T>(
  path: string,
  body: object | null,
  sessionId?: string,
  method = body ? "POST" : "DELETE",
): Promise<T> {
  const headers: Record<string, string> = {};
  if (sessionId) headers["X-Practice-Session"] = sessionId;
  if (body) headers["Content-Type"] = "application/json";

  const backendUrl = import.meta.env.PUBLIC_BACKEND_URL || "/api/$PATH$";
  const response = await fetch(backendUrl.replace("$PATH$", path), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    keepalive: method === "DELETE",
  });
  if (!response.headers.get("Content-Type")?.includes("application/json")) {
    throw new Error("The practice server is unavailable. Please try again.");
  }
  const data = await response.json();
  if (!response.ok) throw new PracticeApiError(data.error ?? "Please try again.", response.status);
  return data as T;
}

export type LiveChannel = 'email' | 'sms';
export type Delivery = { delivery: LiveChannel; destination: string } | { delivery: 'simulated' };
type DeliveryResult = { delivery: LiveChannel } | { code: string };

export type PracticeAccount = { username: string; password: string };

export const api = {
  deliveryOptions: () => request<Record<LiveChannel, boolean>>('delivery-options', null, undefined, 'GET'),
  changeDelivery: (sessionId: string, delivery: Delivery) =>
    request<DeliveryResult>('delivery', delivery, sessionId),
  beginMfa: () =>
    request<{ sessionId: string; account: PracticeAccount }>('sessions', { journey: 'mfa' }),
  beginVerification: (journey: Extract<Journey, 'bank' | 'phone' | 'signup' | 'recovery'>) =>
    request<{ sessionId: string; code: string }>('sessions', { journey }),
  beginShop: (password: string) =>
    request<{ sessionId: string; code: string }>('sessions', { journey: 'shop', password }),
  shopSignIn: (sessionId: string, password: string) =>
    request<{ code: string }>('shop/sign-in', { password }, sessionId),
  shopRecover: (sessionId: string) => request<{ code: string }>('shop/recover', {}, sessionId),
  shopReset: (sessionId: string, password: string) =>
    request<object>('shop/reset', { password }, sessionId),
  createAccount: (password: string) =>
    request<{ sessionId: string }>("sessions", { journey: "password", password }),
  signIn: (sessionId: string, password: string) =>
    request<{ code: string }>("sign-in", { password }, sessionId),
  resend: (sessionId: string) => request<{ code: string }>("resend", {}, sessionId),
  verify: (sessionId: string, code: string) => request<object>("verify", { code }, sessionId),
  discard: (sessionId: string) => request<object>("session", null, sessionId),
};
