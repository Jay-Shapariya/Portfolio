import { initializeApp } from "firebase/app";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase safely; dynamically load analytics so ad blockers
// blocking firebase_analytics.js in dev cannot crash the entire app.
let app = null;
let analytics = null;
let firebaseLogEvent = null;
let analyticsReady = Promise.resolve(null);

if (firebaseConfig.apiKey) {
  try {
    app = initializeApp(firebaseConfig);
    if (typeof window !== 'undefined') {
      analyticsReady = import("firebase/analytics")
        .then(({ getAnalytics, logEvent: sdkLogEvent }) => {
          analytics = getAnalytics(app);
          firebaseLogEvent = sdkLogEvent;
          return { analytics, logEvent: sdkLogEvent };
        })
        .catch((error) => {
          console.warn("Firebase Analytics unavailable (possibly blocked by browser extension):", error);
          return null;
        });
    }
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
} else {
  console.warn("Firebase API Key missing. Analytics will be disabled. Check your environment variables.");
}

const logEvent = (analyticsInstance, eventName, eventParams) => {
  const target = analyticsInstance || analytics;
  if (target && firebaseLogEvent) {
    firebaseLogEvent(target, eventName, eventParams);
  }
};

export { app, analytics, analyticsReady, logEvent };
