// Shared localStorage key across desktop (/) and mobile (/m/) on przeglady-domu.com
export const MY_ORDERS_STORAGE_KEY = "pd_my_orders_v1";
const MY_ORDERS_EVENT = "pd:my-orders-updated";

export const getSavedOrders = () => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MY_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item) => item && item.orderId && item.token)
      : [];
  } catch {
    return [];
  }
};

export const saveOrderLocally = ({
  orderId,
  token,
  propertyLabel = "",
  status = "Zgłoszenie przyjęte",
}) => {
  if (typeof window === "undefined" || !orderId || !token) return [];
  try {
    const existing = getSavedOrders().filter((o) => o.orderId !== orderId);
    const updated = [
      {
        orderId,
        token,
        propertyLabel,
        lastSeenStatus: status,
        savedAt: new Date().toISOString(),
      },
      ...existing,
    ].slice(0, 10);
    localStorage.setItem(MY_ORDERS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(MY_ORDERS_EVENT, { detail: updated }));
    return updated;
  } catch {
    return [];
  }
};

export const saveOrdersBatchLocally = (ordersList = []) => {
  if (typeof window === "undefined" || !Array.isArray(ordersList) || ordersList.length === 0) {
    return getSavedOrders();
  }
  try {
    const existing = getSavedOrders();
    const existingById = new Map(existing.map((o) => [o.orderId, o]));
    const mergedMap = new Map();

    // Incoming synced orders first (newest first from server)
    ordersList.forEach((item) => {
      if (!item || !item.orderId || !item.token) return;
      const prev = existingById.get(item.orderId);
      mergedMap.set(item.orderId, {
        orderId: item.orderId,
        token: item.token,
        propertyLabel: item.propertyLabel || prev?.propertyLabel || "",
        lastSeenStatus: prev?.lastSeenStatus || item.status || "Zgłoszenie przyjęte",
        savedAt: item.savedAt || prev?.savedAt || new Date().toISOString(),
      });
    });

    // Preserve any additional local orders not present in incoming batch
    existing.forEach((prev) => {
      if (!mergedMap.has(prev.orderId)) {
        mergedMap.set(prev.orderId, prev);
      }
    });

    const updated = Array.from(mergedMap.values()).slice(0, 10);
    localStorage.setItem(MY_ORDERS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(MY_ORDERS_EVENT, { detail: updated }));
    return updated;
  } catch {
    return getSavedOrders();
  }
};

export const markOrderStatusSeen = (orderId, status) => {
  if (typeof window === "undefined" || !orderId) return;
  try {
    const updated = getSavedOrders().map((o) =>
      o.orderId === orderId ? { ...o, lastSeenStatus: status } : o
    );
    localStorage.setItem(MY_ORDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
};

export const removeSavedOrder = (orderId) => {
  if (typeof window === "undefined" || !orderId) return [];
  try {
    const updated = getSavedOrders().filter((o) => o.orderId !== orderId);
    localStorage.setItem(MY_ORDERS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(MY_ORDERS_EVENT, { detail: updated }));
    return updated;
  } catch {
    return [];
  }
};

export const onSavedOrdersChange = (callback) => {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback(getSavedOrders());
  window.addEventListener(MY_ORDERS_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(MY_ORDERS_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
};

// Shared admin seen-orders snapshot across desktop (/) and mobile (/m/)
export const ADMIN_SEEN_STORAGE_KEY = "pd_admin_seen_snapshot_v1";

export const getOrderAlertSignature = (order) =>
  `${order?.status || "Zgłoszenie przyjęte"}|${order?.scheduledDate || ""}|${order?.lastUpdatedBy || ""}`;

export const getAdminSeenSnapshot = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ADMIN_SEEN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
};

export const markOrdersSeenByAdmin = (orders = []) => {
  if (typeof window === "undefined" || !Array.isArray(orders)) return;
  try {
    const prev = getAdminSeenSnapshot() || {};
    const next = { ...prev };
    orders.forEach((order) => {
      if (order && order.id) {
        next[order.id] = getOrderAlertSignature(order);
      }
    });
    localStorage.setItem(ADMIN_SEEN_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
};
