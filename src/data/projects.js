// All facts, descriptions, and URLs come verbatim from the original Portfolio.
// Tag spellings are normalized so the Stack layer cross-references accurately.

export const apps = [
  {
    id: "eatbinary-go",
    slug: "eatbinary-go",
    title: "EatBinary Go",
    shortTitle: "Go",
    deviceType: "phone",
    banner: "/image/eatbinary-go.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#7A1712",
    description:
      "EatBinary Go is a restaurant management app that streamlines front-of-house service. Staff can manage tables, customize and search menu items (including voice search), send Kitchen Order Tickets directly to the kitchen, and track running orders, KOT history, bills, payments, and order history. QR-based pairing connects the app to the EatBinary POS over the local network, keeping restaurant data synchronized for faster service and smoother coordination.",
    techStack: ["Flutter", "Riverpod", "Local Network", "POS Integration"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.eatbinary.go",
      },
      {
        label: "App Store",
        kind: "app",
        url: "https://apps.apple.com/in/app/eatbinary-go/id6827100554",
      },
    ],
    screens: [
      "/screens/eatbinary-go/01.webp",
      "/screens/eatbinary-go/02.webp",
      "/screens/eatbinary-go/03.webp",
    ],
  },
  {
    id: "eatbinary-hub",
    slug: "eatbinary-hub",
    title: "EatBinary Hub",
    shortTitle: "Hub",
    deviceType: "tabletPortrait",
    banner: "/image/eatbinary-hub.webp",
    bannerWidth: 1280,
    bannerHeight: 720,
    accent: "#7A1712",
    description:
      "EatBinary Hub is a restaurant operations app for businesses using the EatBinary platform. Link a tablet or phone to your restaurant with a QR code, then manage live online orders, kitchen workflows, menu availability, thermal printing, restaurant settings, and sales reports. Real-time alerts, flexible order controls, and a tablet-first interface help owners, managers, and staff keep service running smoothly.",
    techStack: ["Flutter", "Riverpod", "Printing", "TabLess", "REST APIs"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.eatbinary.hub",
      },
    ],
    screens: [
      "/screens/eatbinary-hub/01.webp",
      "/screens/eatbinary-hub/02.webp",
      "/screens/eatbinary-hub/03.webp",
    ],
  },
  {
    id: "eatbinary-signage",
    slug: "eatbinary-signage",
    title: "EatBinary Signage",
    shortTitle: "Signage",
    deviceType: "tv",
    banner: "/image/eatbinary-signage.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#7A1712",
    description:
      "EatBinary Signage turns an Android TV into a restaurant display for menus, promotions, and announcements. Pair screens instantly using a QR code, then schedule image, video, and text-slide playlists by time of day. Content is stored on the TV for offline playback, while automatic startup, recovery, and syncing keep displays running with minimal staff attention. Supports portrait or landscape installation and is part of the EatBinary restaurant platform.",
    techStack: ["Flutter", "TV", "Riverpod"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.eatbinary.signage",
      },
    ],
    screens: [
      "/screens/eatbinary-signage/01.webp",
      "/screens/eatbinary-signage/02.webp",
      "/screens/eatbinary-signage/03.webp",
    ],
  },
  {
    id: "suraksha-setu",
    slug: "suraksha-setu",
    title: "Suraksha Setu",
    deviceType: "phone",
    banner: "/image/suraksha-setu.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#F7941D",
    description:
      "Suraksha Setu is a community-driven safety application that connects people in emergency situations with nearby individuals willing to help. Users can switch between Victim Mode to request assistance and Savior Mode to help others. With one-tap SOS alerts, nearby volunteer notifications, real-time location sharing, and navigation support, the platform enables faster and more coordinated responses. It also provides private in-app chat, allowing victims and saviors to communicate without sharing personal contact information. By building a connected network of community support, Suraksha Setu makes local assistance more accessible while complementing, not replacing, official emergency services.",
    techStack: ["Flutter", "Bloc", "REST APIs"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.suraksha.newsetu",
      },
      {
        label: "App Store",
        kind: "app",
        url: "https://apps.apple.com/in/app/suraksha-setu/id6757309764",
      },
    ],
    screens: [
      "/screens/suraksha-setu/01.webp",
      "/screens/suraksha-setu/02.webp",
      "/screens/suraksha-setu/03.webp",
    ],
  },
  {
    id: "smart-card",
    slug: "smart-card",
    title: "360 Smart Business Card",
    deviceType: "phone",
    banner: "/image/smart-card.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#2436E8",
    description:
      "360 Smart Business Card is a digital networking app that replaces traditional business cards with a fast, contactless solution using QR codes and NFC technology. It allows users to create and share fully customizable digital profiles—including social links, websites, and portfolios—in under two minutes, without requiring recipients to install the app. Designed for real-world networking scenarios, the app supports seamless sharing, contact management with notes, and scalable features for both individuals and businesses, delivering a modern and efficient professional networking experience.",
    techStack: [
      "Flutter",
      "Firebase",
      "REST APIs",
      "NFC",
      "QR Code",
      "Geolocation",
    ],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.NFC.SmartBusinessCard",
      },
      {
        label: "App Store",
        kind: "app",
        url: "https://apps.apple.com/us/app/smart-business-card-admin-app/id6761824551",
      },
    ],
    screens: [
      "/screens/smart-card/01.webp",
    ],
  },
  {
    id: "unapp",
    slug: "unapp",
    title: "UnApp",
    deviceType: "phone",
    banner: "/image/unapp.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#0C1030",
    description:
      'Un-app is an intelligent, privacy-first utility designed to reduce digital friction by acting as a subtle background agent. Operating on a "Help, Hint, Handle" philosophy, the application learns user behavior to filter noise—such as silently auto-handling unknown calls—and proactively assists with daily logistics. It features agentic capabilities that convert user intent into actions across platforms like YouTube and X, while "Doer" agents analyze historical data (like messages and traffic) to offer pragmatic suggestions. Built with a focus on digital sovereignty, Un-app automates routine tasks and manages attention without compromising user privacy.',
    techStack: ["Flutter", "Java", "Android", "TelecomManager", "Gemini APIs"],
    links: [
      {
        label: "Get the test build",
        kind: "testing",
        url: "https://play.google.com/apps/testing/ai.unapp.communications",
      },
      {
        label: "Join the testing group",
        kind: "group",
        url: "https://groups.google.com/g/un-app-testing-group",
      },
    ],
    screens: [],
  },
  {
    id: "opsbinary",
    slug: "opsbinary",
    title: "OpsBinary",
    deviceType: "phone",
    banner: "/image/opsbinary.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#0B2F5E",
    description:
      "An all-in-one business management platform designed to streamline operations by bringing sales, customer relationships, inventory, invoicing, procurement, and project management into a centralized workspace. It offers real-time dashboards, lead management, client and vendor tracking, automated invoicing, inventory monitoring, purchase approvals, and project management tools. Additional capabilities include QR code integration, intelligent notifications, and an AI-powered assistant for document summarization and business insights. With role-based access control, activity tracking, and an intuitive interface, the platform helps businesses reduce manual work, improve operational visibility, enhance collaboration, and manage daily workflows more efficiently.",
    techStack: ["Flutter", "RazorPay", "AI ChatBot", "Riverpod", "REST APIs"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.ops.binary",
      },
      {
        label: "App Store",
        kind: "app",
        url: "https://apps.apple.com/us/app/opsbinary/id6815221724",
      },
    ],
    screens: [
      "/screens/opsbinary/01.webp",
      "/screens/opsbinary/02.webp",
      "/screens/opsbinary/03.webp",
    ],
  },
  {
    id: "eat-at-home",
    slug: "eat-at-home",
    title: "Eat at Home",
    shortTitle: "Customer",
    deviceType: "phone",
    banner: "/image/eat-at-home.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#9A3F0B",
    description:
      'Eat At Home is a versatile mobile application designed to bridge the gap between dining out and ordering in. Catering to all daily meal needs—from breakfast to dinner—the platform distinguishes itself with a hybrid service model that allows users to seamlessly book dine-in experiences or arrange delivery. A standout feature is the "Enjoy Later" scheduling option, enabling users to plan meals in advance alongside standard on-demand delivery. The app prioritizes convenience and user experience through secure online payments, real-time tracking, and an intuitive interface that ensures fresh, quality food is just a few taps away.',
    techStack: ["Flutter", "Firebase", "GetX"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.eatathomeuser&pcampaignid=web_share",
      },
      {
        label: "App Store",
        kind: "app",
        url: "https://apps.apple.com/in/app/eat-at-home-daily-delights/id6523418467",
      },
    ],
    screens: [
      "/screens/eat-at-home/01.webp",
      "/screens/eat-at-home/02.webp",
    ],
  },
  {
    id: "eat-at-home-host",
    slug: "eat-at-home-host",
    title: "Eat at Home Host",
    shortTitle: "Host",
    deviceType: "phone",
    banner: "/image/eat-at-home-host.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#9A3F0B",
    description:
      "Eat At Home Host is the vendor-side application for the Eat At Home ecosystem, designed to empower home cooks to monetize their culinary skills. This platform serves as a comprehensive management tool where kitchens can register, curate diverse menus (Breakfast to Dinner), and control real-time availability with a simple open/close toggle. To ensure trust and quality, the app incorporates a rigorous admin approval workflow and a transparent commission-based payout system. By combining business management tools with community features like ratings and reviews, the app creates a sustainable marketplace for authentic, homemade food.",
    techStack: ["Flutter", "Firebase", "REST APIs"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.eatathomehost&pcampaignid=web_share",
      },
      {
        label: "App Store",
        kind: "app",
        url: "https://apps.apple.com/in/app/eat-at-home-host/id6535681828",
      },
    ],
    screens: [
      "/screens/eat-at-home-host/01.webp",
      "/screens/eat-at-home-host/02.webp",
      "/screens/eat-at-home-host/03.webp",
    ],
  },
  {
    id: "hudlr",
    slug: "hudlr",
    title: "Hudlr",
    deviceType: "phone",
    banner: "/image/hudlr.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#1D4ED8",
    description:
      "Hudlr is a comprehensive dual-sided marketplace designed to connect fitness enthusiasts with personal trainers globally. Acting as both a booking platform and an e-commerce solution, Hudlr allows individuals to discover niche coaches, book sessions, and join community activities, while empowering trainers to launch their own digital storefronts to sell plans and 1:1 coaching. By integrating social proof through reviews and activity matching, the app creates a trusted ecosystem where athletes can find expert guidance and trainers can scale their businesses beyond the gym.",
    techStack: ["Kotlin", "Android", "Firebase", "REST APIs", "Send-Bird"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.hudlrio",
      },
    ],
    screens: ["/screens/hudlr/01.webp"],
  },
  {
    id: "wetrain-ae",
    slug: "wetrain-ae",
    title: "WeTrain AE",
    deviceType: "phone",
    banner: "/image/wetrain-ae.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#C2410C",
    description:
      "WeTrain is a comprehensive fitness ecosystem designed to bridge the gap between health enthusiasts and certified professional trainers. The application moves beyond generic fitness advice by enabling users to book personalized one-on-one sessions and receive accredited, custom-tailored workout plans. Unique to WeTrain is its dual focus: it serves as both a coaching platform where trainers actively monitor client progress and a retail marketplace for fitness equipment, supplements, and activewear. With features like flexible scheduling, secure payment gateways, and data privacy protocols, WeTrain offers a holistic approach to personal wellness and gym management.",
    techStack: ["Flutter", "Firebase", "REST APIs", "GetX", "Stripe", "Provider"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.abtach.wetrain",
      },
      {
        label: "App Store",
        kind: "app",
        url: "https://apps.apple.com/pk/app/wetrain-ae/id6467429964",
      },
    ],
    screens: [
      "/screens/wetrain-ae/01.webp",
      "/screens/wetrain-ae/02.webp",
      "/screens/wetrain-ae/03.webp",
    ],
  },
  {
    id: "hrms",
    slug: "hrms",
    title: "HRMS",
    deviceType: "phone",
    banner: "/image/hrms.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#0369A1",
    description:
      "A smart, centralized Human Resource Management System that simplifies employee management and everyday HR operations. Employees can access attendance, working hours, leave applications and balances, salary details, and downloadable payslips, while HR teams can manage profiles, announcements, milestones, interview schedules, and notifications. By improving communication and transparency, HRMS streamlines administration and gives teams convenient access to essential workplace information.",
    techStack: ["React Native", "JavaScript", "Android", "iOS"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.hrmslb",
      },
      {
        label: "App Store",
        kind: "app",
        url: "https://apps.apple.com/in/app/hrms-lb/id6759902063",
      },
    ],
    screens: ["/screens/hrms/01.webp"],
  },
  {
    id: "sampark-setu",
    slug: "sampark-setu",
    title: "Sampark Setu",
    deviceType: "phone",
    banner: "/image/sampark-setu.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#6D28D9",
    description:
      "Sampark Setu is a digital community platform for the Vataliya Prajapati community, managed by Shri Vataliya Prajapati Gyanti Vikas Trust. It brings members and families together through a verified member directory, family profiles, announcements, events, death notices, condolence updates, and committee information. Restricted to approved members, it offers a centralized, user-friendly space to share important updates, stay connected, and strengthen community relationships.",
    techStack: ["React Native", "JavaScript", "Firebase", "Android"],
    links: [
      {
        label: "Play Store",
        kind: "play",
        url: "https://play.google.com/store/apps/details?id=com.vikastrust.samparksetu",
      },
    ],
    screens: ["/screens/sampark-setu/01.webp"],
  },
  {
    id: "infix",
    slug: "infix",
    title: "Infix - LMS App",
    deviceType: "phone",
    banner: "/image/infix.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#0369A1",
    description:
      "Infix is an innovative school management system designed to streamline educational operations, enhance communication between stakeholders, and provide a seamless experience for students, teachers, parents, and administrators. Built with Flutter for the front end and Firebase for the backend, Infix offers a user-friendly interface and secure authentication managed via Firebase. The project consists of four modules: Student, Teacher, Parent, and Admin, each tailored to meet the specific needs of its users. Key features include attendance tracking, assignment management, real-time notifications, and performance analytics, all aimed at fostering an efficient and collaborative learning environment.",
    techStack: ["Flutter", "Firebase"],
    links: [
      {
        label: "Live Demo",
        kind: "demo",
        url: "https://drive.google.com/file/d/1I2UroLQ36dF2nqGd-iOtcCzzxKd_fGAK/view?usp=sharing",
      },
    ],
    screens: [],
  },
  {
    id: "healthoholic",
    slug: "healthoholic",
    title: "HealthoHolic",
    deviceType: "phone",
    banner: "/image/healthoholic-app.webp",
    secondaryBanner: "/image/healthoholic-figma.webp",
    bannerWidth: 1280,
    bannerHeight: 714,
    accent: "#15803D",
    description:
      "HealthoHolic is a holistic fitness and wellness platform designed with a user-centric approach rooted in Human-Computer Interaction (HCI) principles. Born from extensive user research and persona generation, the prototype integrates physical fitness (Workout Scheduling, Activity Tracking, Yoga) with mental well-being (Meditation) and lifestyle management (Diet Suggestions, Nearby Centers). The interface prioritizes visual clarity and intuitive navigation, ensuring a seamless experience for users to track progress, connect socially, and locate fitness facilities without friction.",
    techStack: ["Flutter", "Provider", "Figma"],
    links: [
      {
        label: "Code",
        kind: "code",
        url: "https://github.com/Jay-Shapariya/healthoholic-flutter-app.git",
      },
      {
        label: "Figma",
        kind: "figma",
        url: "https://www.figma.com/file/PNuoPtI7JYX1rKamMCSOeZ/HCI_Project_HealthoHolic?type=design&node-id=0%3A1&mode=design&t=DAwOqoYZhwAF3o1L-1",
      },
      {
        label: "Demo",
        kind: "demo",
        url: "https://drive.google.com/file/d/1GBFJBevrFkjtBX72FMtEZNCbOh8K-eph/view?usp=sharing",
      },
    ],
    screens: [],
  },
];

export const appsById = Object.fromEntries(apps.map((app) => [app.id, app]));

const dedupe = (list) => [...new Set(list)];

export const showcaseSlots = [
  {
    id: "eatbinary",
    title: "EatBinary",
    subtitle: "Go, Hub, Signage",
    backdrop: "#7A1712",
    textTone: "light",
    textColor: "#FFFFFF",
    oneLine: "Table orders, kitchen workflow and TV menu boards for restaurants.",
    specialMoment: "three-devices",
    appIds: ["eatbinary-go", "eatbinary-hub", "eatbinary-signage"],
    techStack: dedupe([
      ...appsById["eatbinary-go"].techStack,
      ...appsById["eatbinary-hub"].techStack,
      ...appsById["eatbinary-signage"].techStack,
    ]),
    iconLabel: "EB",
  },
  {
    id: "suraksha-setu",
    title: "Suraksha Setu",
    backdrop: "#F7941D",
    textTone: "dark",
    textColor: "#0C1030",
    oneLine: "One-tap SOS that alerts nearby volunteers.",
    specialMoment: "sos-rings",
    appIds: ["suraksha-setu"],
    techStack: appsById["suraksha-setu"].techStack,
    iconLabel: "SS",
  },
  {
    id: "smart-card",
    title: "360 Smart Business Card",
    backdrop: "#C9D2FF",
    textTone: "dark",
    textColor: "#0C1030",
    oneLine: "Share a business card by NFC or QR code.",
    specialMoment: "nfc-tap",
    appIds: ["smart-card"],
    techStack: appsById["smart-card"].techStack,
    iconLabel: "360",
  },
  {
    id: "wetrain-ae",
    title: "WeTrain AE",
    backdrop: "#A7C2B1",
    textTone: "dark",
    textColor: "#0C1030",
    oneLine: "Book certified trainers and shop fitness gear in one app.",
    specialMoment: null,
    appIds: ["wetrain-ae"],
    techStack: appsById["wetrain-ae"].techStack,
    iconLabel: "WT",
  },
  {
    id: "opsbinary",
    title: "OpsBinary",
    backdrop: "#0B2F5E",
    textTone: "light",
    textColor: "#FFFFFF",
    oneLine: "Sales, CRM, inventory, invoicing and projects in one place.",
    specialMoment: null,
    appIds: ["opsbinary"],
    techStack: appsById["opsbinary"].techStack,
    iconLabel: "OB",
  },
  {
    id: "eat-at-home",
    title: "Eat at Home",
    subtitle: "and Eat at Home Host",
    backdrop: "#FFE3C2",
    textTone: "dark",
    textColor: "#0C1030",
    oneLine: "Customers book meals; home cooks run their kitchens.",
    specialMoment: "two-phones",
    appIds: ["eat-at-home", "eat-at-home-host"],
    techStack: dedupe([
      ...appsById["eat-at-home"].techStack,
      ...appsById["eat-at-home-host"].techStack,
    ]),
    iconLabel: "EH",
  },
];

export const allAppsIds = apps.map((app) => app.id);

export const otherApps = apps;

export const filterOptions = ["All", "Flutter", "React Native", "Kotlin"];

export function getStoreCounts() {
  let playStore = 0;
  let appStore = 0;
  let testingTracks = 0;

  for (const app of apps) {
    for (const link of app.links) {
      if (link.kind === "play") playStore += 1;
      else if (link.kind === "app") appStore += 1;
      else if (link.kind === "testing") testingTracks += 1;
    }
  }

  return {
    totalApps: apps.length,
    playStore,
    appStore,
    testingTracks,
  };
}

export function getAppMonogram(title) {
  if (title === "Eat at Home Host") return "HO";
  const words = title
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  if (/^\d+$/.test(words[0])) return words[0].slice(0, 3);
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
