import { useEffect, useRef } from "react";
import { analytics, analyticsReady, logEvent } from "../utils/firebase";

/**
 * Fire a custom analytics event safely from anywhere without mounting hooks.
 */
export function trackEvent(eventName, eventParams = {}) {
  if (analytics) {
    logEvent(analytics, eventName, eventParams);
    return;
  }
  analyticsReady.then((ready) => {
    if (ready?.analytics) {
      logEvent(ready.analytics, eventName, eventParams);
    }
  });
}

/**
 * Mount ONCE at the app root to track page_view, heartbeat, and session duration.
 */
export function useAnalytics() {
  const sessionStartRef = useRef(Date.now());
  const sessionEndedRef = useRef(false);

  useEffect(() => {
    let active = true;
    sessionStartRef.current = Date.now();
    sessionEndedRef.current = false;

    analyticsReady.then((ready) => {
      if (active && ready?.analytics) {
        logEvent(ready.analytics, "page_view", {
          page_title: document.title,
          page_location: window.location.href,
          page_path: window.location.pathname,
        });
      }
    });

    const heartbeatInterval = setInterval(() => {
      if (analytics) {
        logEvent(analytics, "session_heartbeat", {
          duration_so_far: Math.floor(
            (Date.now() - sessionStartRef.current) / 1000
          ),
        });
      }
    }, 60000);

    const endSession = () => {
      if (sessionEndedRef.current || !analytics) return;
      sessionEndedRef.current = true;
      const duration = Math.floor(
        (Date.now() - sessionStartRef.current) / 1000
      );
      logEvent(analytics, "session_duration", {
        duration_seconds: duration,
      });
    };

    window.addEventListener("beforeunload", endSession);

    return () => {
      active = false;
      clearInterval(heartbeatInterval);
      window.removeEventListener("beforeunload", endSession);
      endSession();
    };
  }, []);

  return { trackEvent };
}

export default useAnalytics;
