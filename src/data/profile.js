export const profile = {
  name: "Jay Shapariya",
  firstName: "Jay",
  lastName: "Shapariya",
  role: "Mobile App Developer",
  tagline: "Cross-Platform · Native Android · iOS · Multi-Device",
  location: "Ahmedabad, Gujarat, India",
  city: "Ahmedabad",
  availability: "Open to mobile engineering roles & product builds",
  heroLine:
    "I engineer high-craft Android, iOS, tablet, and TV apps with Flutter, React Native, Kotlin, and Java — turning complex workflows into effortless 60fps experiences.",
  heroHint: "Drag to spin 360° · Tap any layer to inspect its widget code",
  assembleEyebrow: "About Me",
  assembleTitle: "3+ years shipping production mobile ecosystems",
  assembleLead:
    "I'm Jay Shapariya, a mobile app developer based in Ahmedabad, Gujarat specializing in Flutter, React Native, and native Android (Kotlin & Java).",
  assembleBody: [
    "Over the past 3+ years, I have architected and delivered production applications across Android phones, iPhones, tablets, and Android TVs — taking ideas from Figma prototypes and clean state architecture all the way to live Google Play and Apple App Store releases.",
    "My work spans demanding, real-world domains: restaurant POS suites operating over local networks with thermal printing and offline TV signage (EatBinary), AI-assisted call-handling agents built with Android TelecomManager and TensorFlow Lite (UnApp), one-tap community SOS platforms (Suraksha Setu), contactless NFC/QR networking (360 Smart Business Card), business operations suites (OpsBinary), food delivery marketplaces, fitness coaching platforms, HRMS, and community apps.",
    "I care deeply about performance, maintainable architecture, and tactile UX — pairing predictable state management (Riverpod, Bloc, GetX, Provider) and cloud backends (Firebase, Supabase, REST APIs) with native bridges, payments (Stripe, RazorPay), real-time chat, and modern AI-assisted development workflows to ship faster without compromising stability.",
  ],
  aboutPillars: [
    {
      id: "cross-platform",
      title: "Multi-Device Craft",
      description:
        "Flutter & React Native apps engineered for Android phones, iOS, tablets, and Android TVs from clean, scalable component systems.",
    },
    {
      id: "native-hardware",
      title: "Native & Hardware Bridges",
      description:
        "Kotlin, Java, and Swift platform channels powering TelecomManager call routing, NFC tap-to-share, QR pairing, thermal printing, and GPS.",
    },
    {
      id: "architecture-cloud",
      title: "Clean State & Realtime",
      description:
        "Structured data flow with Riverpod, Bloc, GetX, and Provider backed by Firebase, Supabase, REST APIs, sockets, and on-device AI.",
    },
    {
      id: "shipping",
      title: "Idea to Store Release",
      description:
        "Full ownership from Figma handoff and responsive UI polish to Play Store and App Store compliance, signing, optimization, and maintenance.",
    },
  ],
  languages: [
    { name: "English", level: "Fluent" },
    { name: "Hindi", level: "Fluent" },
    { name: "Gujarati", level: "Native" },
  ],
  email: "shapariyajay@gmail.com",
  phone: "+91 70436 24875",
  phoneHref: "tel:+917043624875",
  resumeUrl: "/cv/jay-shapariya-resume.pdf",
  calendlyUrl: "https://calendly.com/shapariyajay",
  linkedinUrl: "https://www.linkedin.com/in/jay-shapariya-885379250/",
  githubUrl: "https://github.com/Jay-Shapariya",
  formSubmitEndpoint: "https://formsubmit.co/ajax/shapariyajay@gmail.com",
  portrait: "/image/jay.jpeg",
  avatar: "/image/jay-avatar.webp",
  aiTools: [
    "Cursor",
    "Claude",
    "ChatGPT",
    "Google AI Studio",
    "Antigravity",
    "Stitch",
    "Lovable",
    "Suno AI",
    "Open Claw",
  ],
  aiToolsNote:
    "AI tools I work with: Cursor, Claude, ChatGPT, Google AI Studio, Antigravity, Stitch, Lovable, Suno AI, Open Claw.",
};

export const heroLayers = [
  {
    id: "background",
    name: "Scaffold",
    draws: "Studio canvas & grid",
    code: "Scaffold(backgroundColor: studioCobalt, body: AppShell())",
    offset: 0,
  },
  {
    id: "appbar",
    name: "AppBar",
    draws: "Header & live status",
    code: "AppBar(title: Text('Jay Shapariya'), actions: [StatusDot()])",
    offset: 1,
  },
  {
    id: "profile",
    name: "ProfileCard",
    draws: "Avatar, role & city",
    code: "ProfileCard(name: 'Jay', exp: '3+ yrs', city: 'Ahmedabad')",
    offset: 2,
  },
  {
    id: "list",
    name: "StackList",
    draws: "Core mobile engines",
    code: "ListView(children: ['Flutter', 'React Native', 'Kotlin'].map(Tile))",
    offset: 3,
  },
  {
    id: "button",
    name: "ActionFAB",
    draws: "Hire me -> Contact",
    code: "FloatingActionButton.extended(onPressed: scrollToContact)",
    offset: 4,
  },
];
