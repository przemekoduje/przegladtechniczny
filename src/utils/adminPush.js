import { httpsCallable } from "firebase/functions";
import { functions } from "../firebase";

export const VAPID_PUBLIC_KEY =
  process.env.REACT_APP_VAPID_PUBLIC_KEY ||
  "BJloXh7bOFJtnp-9c6K5354GkIYVKzqMWJbfBnyJCkBZdH0OqAHOVyyuCSQG4Z_98XwXJhMmKAecjhI6T8Us0Hw";

const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export const detectPushEnvironment = () => {
  if (typeof window === "undefined") {
    return { isIOS: false, isStandalone: false, supported: false, permission: "default" };
  }
  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator.standalone === true;
  const supported =
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;
  const permission =
    "Notification" in window ? Notification.permission : "unsupported";

  return { isIOS, isStandalone, supported, permission };
};

export const ensureServiceWorker = async () => {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Ta przeglądarka nie obsługuje Service Worker.");
  }
  await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  return navigator.serviceWorker.ready;
};

export const getCurrentPushSubscription = async () => {
  const env = detectPushEnvironment();
  if (!env.supported) return null;
  try {
    const registration = await ensureServiceWorker();
    return await registration.pushManager.getSubscription();
  } catch {
    return null;
  }
};

export const subscribeAdminPush = async () => {
  const env = detectPushEnvironment();
  if (!env.supported) {
    if (env.isIOS && !env.isStandalone) {
      throw new Error(
        "Na iPhone najpierw dodaj aplikację do ekranu początkowego (Udostępnij → Dodaj do ekranu początkowego) i otwórz ją z ikony na pulpicie."
      );
    }
    throw new Error("Twoja przeglądarka nie obsługuje powiadomień Push.");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error(
      "Nie udzielono zgody na powiadomienia. Włącz je w ustawieniach telefonu/przeglądarki."
    );
  }

  const registration = await ensureServiceWorker();
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
  }

  const deviceLabel = `${env.isIOS ? "iPhone/iPad PWA" : "Desktop/Android"} (${
    navigator.platform || "Web"
  })`;

  const registerFn = httpsCallable(functions, "registerAdminPushSubscription");
  await registerFn({
    subscription: subscription.toJSON(),
    deviceLabel,
  });

  return subscription;
};

export const unsubscribeAdminPush = async () => {
  const sub = await getCurrentPushSubscription();
  if (!sub) return;
  try {
    const unregisterFn = httpsCallable(functions, "unregisterAdminPushSubscription");
    await unregisterFn({ endpoint: sub.endpoint });
  } catch {
    // continue local unsubscribe
  }
  await sub.unsubscribe();
};

export const sendTestAdminPush = async () => {
  const testFn = httpsCallable(functions, "sendTestAdminPush");
  const res = await testFn();
  return res.data;
};
