import { apps } from "./projects.js";

export const stackLayers = [
  {
    id: "ui",
    name: "UI",
    description: "Cross-platform screens, layout systems, and markup.",
    items: ["Flutter", "Dart", "React Native", "JavaScript", "HTML", "CSS", "XML"],
  },
  {
    id: "native",
    name: "Native",
    description: "Platform-level Android and iOS bridges.",
    items: ["Kotlin", "Java", "Swift"],
  },
  {
    id: "state",
    name: "State",
    description: "Predictable data flow across screens and services.",
    items: ["Riverpod", "Bloc", "GetX", "Provider"],
  },
  {
    id: "services",
    name: "Services",
    description: "Backends, payments, real-time chat, and AI APIs.",
    items: [
      "Firebase",
      "Supabase",
      "REST APIs",
      "Stripe",
      "RazorPay",
      "Send-Bird",
      "Gemini APIs",
    ],
  },
  {
    id: "device",
    name: "Device",
    description: "Hardware sensors, telephony, and local peripherals.",
    items: ["NFC", "QR Code", "TelecomManager", "Geolocation", "Printing"],
  },
  {
    id: "tools",
    name: "Tools",
    description: "Design handoff, version control, and commerce integrations.",
    items: ["Figma", "Git", "GitHub", "Shopify"],
  },
];

const normalizeTag = (tag) =>
  tag
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace("restapis", "restapi")
    .replace("geolocationapis", "geolocation");

export function getAppsForTech(techName) {
  const needle = normalizeTag(techName);
  return apps.filter((app) =>
    app.techStack.some((tag) => normalizeTag(tag) === needle)
  );
}
