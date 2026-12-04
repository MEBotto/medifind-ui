import { useEffect } from "react";

import { useAppDispatch, useAppSelector } from "@/app/hooks";

import { store } from "@/app/store";

import { baseApi } from "@/services/baseApi";

import { notificationsApi } from "./notificationsApi";

// Connection configuration

const INITIAL_RECONNECT_DELAY = 1000;

const MAX_RECONNECT_DELAY = 30000;

const STREAM_TIMEOUT = 60000;

const MAX_BUFFER_LENGTH = 65536;

const ORDER_EVENTS = new Set([
  "ORDER_PENDING",
  "ORDER_PREPARING",
  "ORDER_READY",
  "ORDER_DELIVERED",
  "ORDER_CANCELLED",
]);

// Stream event types

type NotificationStreamEvent =
  | {
      kind: "new";
      id: string;
      userId: string;
      type: string;
    }
  | {
      kind: "read";
      userId: string;
    };

// SSE event parser

function parseEvent(frame: string): NotificationStreamEvent | null {
  const lines = frame.split("\n");

  const eventName = lines
    .find((line) => line.startsWith("event:"))
    ?.slice(6)
    .trim();

  if (eventName !== "notification:new" && eventName !== "notification:read") {
    return null;
  }

  const data = lines
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");

  try {
    const parsed = JSON.parse(data);

    if (!parsed || typeof parsed.userId !== "string") {
      return null;
    }

    if (eventName === "notification:read") {
      return {
        kind: "read",
        userId: parsed.userId,
      };
    }

    if (typeof parsed.id !== "string" || typeof parsed.type !== "string") {
      return null;
    }

    return {
      kind: "new",
      id: parsed.id,
      userId: parsed.userId,
      type: parsed.type,
    };
  } catch {
    return null;
  }
}

// Global notification stream

export default function NotificationStream() {
  const dispatch = useAppDispatch();

  const token = useAppSelector((state) => state.auth.session?.token);

  const userId = useAppSelector((state) => state.auth.session?.user.id);

  const role = useAppSelector((state) => state.auth.session?.user.role);

  const generation = useAppSelector((state) => state.auth.generation);

  const initialized = useAppSelector((state) => state.auth.initialized);

  useEffect(() => {
    if (!initialized || !token || !userId) {
      return;
    }

    // Connection state

    let active = true;

    let reconnectTimer: number | undefined;

    let connection: AbortController | undefined;

    let reconnectDelay = INITIAL_RECONNECT_DELAY;

    const receivedIds = new Set<string>();

    // Session isolation

    function isCurrentSession() {
      const auth = store.getState().auth;

      return (
        active &&
        auth.initialized &&
        auth.generation === generation &&
        auth.session?.user.id === userId &&
        auth.session?.token === token &&
        auth.session?.user.role === role
      );
    }

    // Recover missed events after reconnecting.

    function synchronize() {
      if (!isCurrentSession()) return;

      dispatch(
        notificationsApi.util.invalidateTags([
          "Notifications",
          "Orders",
          "PharmacyOrders",
          "Inventory",
          "Catalog",
          "CatalogRequests",
          "Category",
          "Laboratory",
        ]),
      );
    }

    // Process incoming events.

    function handleEvent(event: NotificationStreamEvent) {
      if (!isCurrentSession() || event.userId !== userId) {
        return;
      }

      // Notification read events only affect
      // the inbox and unread counter.

      if (event.kind === "read") {
        dispatch(notificationsApi.util.invalidateTags(["Notifications"]));

        return;
      }

      // Deduplicate new notifications.

      if (receivedIds.has(event.id)) {
        return;
      }

      receivedIds.add(event.id);

      if (receivedIds.size > 200) {
        const oldest = receivedIds.values().next().value;

        if (oldest !== undefined) {
          receivedIds.delete(oldest);
        }
      }

      // Order notifications

      if (ORDER_EVENTS.has(event.type)) {
        dispatch(
          notificationsApi.util.invalidateTags([
            "Notifications",
            "Orders",
            "PharmacyOrders",
            "Inventory",
            "Catalog",
          ]),
        );

        return;
      }

      // Existing catalog notifications

      dispatch(
        notificationsApi.util.invalidateTags([
          "Notifications",
          "CatalogRequests",
          "Catalog",
          "Inventory",
          "Category",
          "Laboratory",
        ]),
      );
    }

    // Automatic reconnection

    function scheduleReconnect() {
      if (!isCurrentSession() || reconnectTimer !== undefined) {
        return;
      }

      const jitter = Math.floor(Math.random() * 500);

      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = undefined;

        void connect();
      }, reconnectDelay + jitter);

      reconnectDelay = Math.min(reconnectDelay * 2, MAX_RECONNECT_DELAY);
    }

    // SSE connection

    async function connect() {
      if (!isCurrentSession() || connection) {
        return;
      }

      const controller = new AbortController();

      connection = controller;

      let watchdog: number | undefined;

      let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;

      function resetWatchdog() {
        window.clearTimeout(watchdog);

        watchdog = window.setTimeout(() => {
          controller.abort();
        }, STREAM_TIMEOUT);
      }

      try {
        resetWatchdog();

        const apiUrl = (import.meta.env.VITE_API_URL || "/api").replace(
          /\/$/,
          "",
        );

        const response = await fetch(`${apiUrl}/notifications/stream`, {
          method: "GET",

          headers: {
            Authorization: `Bearer ${token}`,

            Accept: "text/event-stream",
          },

          cache: "no-store",

          credentials: "include",

          signal: controller.signal,
        });

        if (!isCurrentSession()) {
          return;
        }

        // Refresh expired credentials using
        // the existing refresh coordination.

        if (response.status === 401) {
          const request = dispatch(
            baseApi.endpoints.renewSession.initiate(undefined, {
              track: false,
            }),
          );

          await request.unwrap().catch(() => false);

          return;
        }

        if (
          !response.ok ||
          !response.body ||
          !response.headers.get("content-type")?.includes("text/event-stream")
        ) {
          throw new Error("Notification stream unavailable");
        }

        reader = response.body.getReader();

        const decoder = new TextDecoder();

        let buffer = "";

        let connected = false;

        while (isCurrentSession() && !controller.signal.aborted) {
          const { value, done } = await reader.read();

          if (done) break;

          resetWatchdog();

          buffer += decoder.decode(value, {
            stream: true,
          });

          buffer = buffer.replace(/\r\n/g, "\n");

          let boundary: number;

          while ((boundary = buffer.indexOf("\n\n")) !== -1) {
            const frame = buffer.slice(0, boundary);

            buffer = buffer.slice(boundary + 2);

            if (!isCurrentSession()) {
              return;
            }

            if (!connected) {
              connected = true;

              reconnectDelay = INITIAL_RECONNECT_DELAY;

              synchronize();
            }

            const event = parseEvent(frame);

            if (event) {
              handleEvent(event);
            }
          }

          if (buffer.length > MAX_BUFFER_LENGTH) {
            throw new Error("Invalid notification stream");
          }
        }
      } catch {
        // Transient errors are recovered
        // through automatic reconnection.
      } finally {
        window.clearTimeout(watchdog);

        controller.abort();

        if (reader) {
          await reader.cancel().catch(() => undefined);

          reader.releaseLock();
        }

        if (connection === controller) {
          connection = undefined;
        }

        if (isCurrentSession()) {
          scheduleReconnect();
        }
      }
    }

    // Reconnect when internet is restored.

    function handleOnline() {
      if (!isCurrentSession()) return;

      window.clearTimeout(reconnectTimer);

      reconnectTimer = undefined;

      reconnectDelay = INITIAL_RECONNECT_DELAY;

      if (connection) {
        connection.abort();
      } else {
        void connect();
      }
    }

    window.addEventListener("online", handleOnline);

    void connect();

    // Cleanup on logout or session changes.

    return () => {
      active = false;

      window.clearTimeout(reconnectTimer);

      connection?.abort();

      window.removeEventListener("online", handleOnline);
    };
  }, [initialized, token, userId, role, generation, dispatch]);

  return null;
}
