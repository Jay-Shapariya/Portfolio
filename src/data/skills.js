import { apps } from "./projects.js";

export const stackLayers = [
  {
    id: "ui",
    name: "UI & Frameworks",
    shortName: "UI",
    accent: "#3B82F6",
    accentSoft: "rgba(59, 130, 246, 0.22)",
    layerTag: "L6",
    description:
      "Cross-platform mobile, tablet, TV, and web presentation layers engineered for crisp 60fps interfaces.",
    items: [
      { name: "Flutter", role: "Primary cross-platform UI toolkit" },
      { name: "Dart", role: "Typed language powering Flutter apps", aliasOf: "Flutter" },
      { name: "React Native", role: "Native iOS & Android with JS/React" },
      { name: "JavaScript", role: "Dynamic scripting & app logic" },
      { name: "HTML", role: "Semantic web markup" },
      { name: "CSS", role: "Responsive styling & motion" },
      { name: "XML", role: "Native Android layout definitions" },
    ],
  },
  {
    id: "native",
    name: "Native Platforms",
    shortName: "Native",
    accent: "#3DDC84",
    accentSoft: "rgba(61, 220, 132, 0.22)",
    layerTag: "L5",
    description:
      "Platform-level Android and iOS bridges, native services, and deep OS integrations.",
    items: [
      { name: "Kotlin", role: "Modern native Android development" },
      { name: "Java", role: "Android SDK services & bridges" },
      { name: "Swift", role: "iOS build integration & extensions" },
      { name: "Android", role: "OS lifecycle, TV & foreground APIs" },
      { name: "iOS", role: "Xcode parity & App Store compliance" },
    ],
  },
  {
    id: "state",
    name: "State & Architecture",
    shortName: "State",
    accent: "#A855F7",
    accentSoft: "rgba(168, 85, 247, 0.22)",
    layerTag: "L4",
    description:
      "Predictable unidirectional data flow, dependency injection, and modular feature boundaries.",
    items: [
      { name: "Riverpod", role: "Compile-safe reactive state & DI" },
      { name: "Bloc", role: "Event-driven business logic streams" },
      { name: "GetX", role: "Lightweight state, routing & DI" },
      { name: "Provider", role: "Scoped widget-tree state sharing" },
    ],
  },
  {
    id: "services",
    name: "Cloud, Payments & AI",
    shortName: "Services",
    accent: "#F59E0B",
    accentSoft: "rgba(245, 158, 11, 0.22)",
    layerTag: "L3",
    description:
      "Realtime backends, authenticated APIs, payment gateways, live messaging, and intelligent assistants.",
    items: [
      { name: "Firebase", role: "Auth, Firestore, FCM & Cloud Storage" },
      { name: "Supabase", role: "Postgres backend & realtime sync" },
      { name: "REST APIs", role: "Typed networking & sync pipelines" },
      { name: "Stripe", role: "Global card & subscription payments" },
      { name: "RazorPay", role: "Indian checkout & invoicing flows" },
      { name: "Send-Bird", role: "In-app chat & messaging SDK" },
      { name: "Gemini APIs", role: "Agentic AI workflows & assistants" },
    ],
  },
  {
    id: "device",
    name: "Device & Hardware",
    shortName: "Device",
    accent: "#FF3D7F",
    accentSoft: "rgba(255, 61, 127, 0.22)",
    layerTag: "L2",
    description:
      "Sensors, telephony, contactless sharing, local POS networking, and physical restaurant peripherals.",
    items: [
      { name: "NFC", role: "Tap-to-share contactless card I/O" },
      { name: "QR Code", role: "Dynamic pairing & instant vCards" },
      { name: "TelecomManager", role: "Call screening & auto-answer API" },
      { name: "Geolocation", role: "Live SOS & map coordinate tracking" },
      { name: "Printing", role: "Thermal KOT & receipt printing" },
      { name: "Local Network", role: "Zero-latency POS-to-device sync" },
      { name: "TV", role: "Android TV signage & kiosk mode" },
    ],
  },
  {
    id: "tools",
    name: "Design & Delivery",
    shortName: "Tools",
    accent: "#38BDF8",
    accentSoft: "rgba(56, 189, 248, 0.22)",
    layerTag: "L1",
    description:
      "Product design handoff, collaborative version control, commerce tooling, and store deployment pipelines.",
    items: [
      { name: "Figma", role: "UI/UX prototyping & design handoff" },
      { name: "Git", role: "Branching, rebase & release workflows" },
      { name: "GitHub", role: "PR reviews, issues & source hosting" },
      { name: "Shopify", role: "Headless commerce integrations" },
    ],
  },
];

const normalizeTag = (tag) =>
  tag
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace("restapis", "restapi")
    .replace("geolocationapis", "geolocation");

export function getAppsForTech(techName, aliasOf) {
  const needle = normalizeTag(aliasOf || techName);
  return apps.filter((app) =>
    app.techStack.some((tag) => normalizeTag(tag) === needle)
  );
}
