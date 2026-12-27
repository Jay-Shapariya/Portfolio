import { getExperience } from "../utils/experience.js";

export function getProfile() {
  const exp = getExperience();
  return {
    name: "Jay Shapariya",
    firstName: "Jay",
    lastName: "Shapariya",
    role: "Mobile App Developer",
    location: "Ahmedabad, Gujarat",
    city: "Ahmedabad",
    availability: "Open to mobile developer roles",
    heroLine:
      "I build Android and iOS apps with Flutter, React Native and Kotlin.",
    experience: exp,
    aboutTitle: "Mobile apps, from design to store release",
    aboutBody: `I'm Jay, a mobile app developer based in Ahmedabad with ${exp.label} years of professional experience. I build Android and iOS apps with Flutter, React Native and Kotlin, with a focus on clean architecture, smooth interfaces and reliable performance.`,
    aboutPoints: [
      { label: "Cross-platform", value: "Flutter and React Native" },
      { label: "Native", value: "Kotlin and Java" },
      { label: "Delivery", value: "Google Play and App Store releases" },
    ],
    languagesLine: "English (Fluent) · Hindi (Fluent) · Gujarati (Native)",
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
  };
}

export const profile = getProfile();

export const heroLayers = [
  {
    id: "background",
    name: "Scaffold",
    draws: "Studio canvas",
    code: "Scaffold(backgroundColor: studioBlue, body: AppShell())",
    offset: 0,
  },
  {
    id: "appbar",
    name: "AppBar",
    draws: "Header and status",
    code: "AppBar(title: Text('Jay Shapariya'))",
    offset: 1,
  },
  {
    id: "profile",
    name: "ProfileCard",
    draws: "Avatar and role",
    code: `ProfileCard(name: 'Jay', exp: '${profile.experience.label} yrs', city: 'Ahmedabad')`,
    offset: 2,
  },
  {
    id: "list",
    name: "ListView",
    draws: "Core frameworks",
    code: "ListView(children: ['Flutter', 'React Native', 'Kotlin'].map(Tile))",
    offset: 3,
  },
  {
    id: "button",
    name: "FAB",
    draws: "Hire me",
    code: "FloatingActionButton.extended(onPressed: scrollToContact)",
    offset: 4,
  },
];
