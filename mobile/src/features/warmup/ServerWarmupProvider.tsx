import { useEffect, useState, useSyncExternalStore } from "react";
import type { PropsWithChildren } from "react";
import { AppState } from "react-native";
import { ensureServerAwake, getServerWarming, subscribeServerWarming } from "../../api/client";
import { LoadingModal } from "../../components/LoadingModal";

/** Brief delay so a fast ping on an awake server does not flash the overlay. */
const OVERLAY_DELAY_MS = 600;

/**
 * Shows the "Waking up the server" overlay while the API client pings a
 * sleeping free-tier backend (see ensureServerAwake in api/client), and
 * proactively re-checks on launch and whenever the app returns to the
 * foreground after being away. Per-request staleness checks in the API
 * client cover an app that stayed open in the foreground while idle.
 */
export function ServerWarmupProvider({ children }: PropsWithChildren) {
  const warming = useSyncExternalStore(subscribeServerWarming, getServerWarming);
  const [overlayVisible, setOverlayVisible] = useState(false);

  useEffect(() => {
    if (!warming) {
      setOverlayVisible(false);
      return;
    }
    const timer = setTimeout(() => setOverlayVisible(true), OVERLAY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [warming]);

  useEffect(() => {
    void ensureServerAwake();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void ensureServerAwake();
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <>
      {children}
      <LoadingModal
        visible={overlayVisible}
        message="Waking up the server…"
        detail="The free-plan server sleeps when idle. This usually takes under a minute."
      />
    </>
  );
}
