export const profile = {
  name: "Jay Shapariya",
  firstName: "Jay",
  lastName: "Shapariya",
  role: "Mobile app developer",
  location: "Ahmedabad, Gujarat",
  city: "Ahmedabad",
  heroLine:
    "I build Android and iOS apps with Flutter, React Native, Kotlin and Java. Based in Ahmedabad.",
  heroHint: "Drag to rotate. Tap a layer to see its code.",
  assembleTitle: "3+ years building mobile apps",
  assembleBody:
    "I'm Jay, a mobile app developer working in Flutter, React Native and native Android. I've delivered food delivery, fitness, learning management and AI-powered telecom apps.",
  email: "shapariyajay@gmail.com",
  phone: "+91 70436 24875",
  phoneHref: "tel:+917043624875",
  resumeUrl: "/cv/jay-shapariya-resume.pdf",
  calendlyUrl: "https://calendly.com/shapariyajay",
  linkedinUrl: "https://www.linkedin.com/in/jay-shapariya-885379250/",
  githubUrl: "https://github.com/Jay-Shapariya",
  formSubmitEndpoint: "https://formsubmit.co/ajax/shapariyajay@gmail.com",
  portrait: "/image/jay.jpeg",
  version: "Version 2.0",
  aiToolsNote:
    "AI tools I work with: Cursor, Claude, ChatGPT, Google AI Studio, Antigravity, Stitch, Lovable, Suno AI, Open Claw.",
};

export const heroLayers = [
  {
    id: "background",
    name: "Background",
    draws: "Studio blue screen",
    code: "Scaffold(backgroundColor: studioBlue)",
    offset: 0,
  },
  {
    id: "appbar",
    name: "App bar",
    draws: "Jay Shapariya",
    code: "AppBar(title: Text('Jay Shapariya'))",
    offset: 1,
  },
  {
    id: "profile",
    name: "Profile card",
    draws: "jay.jpeg and role",
    code: "CircleAvatar(backgroundImage: AssetImage('jay.jpeg'))",
    offset: 2,
  },
  {
    id: "list",
    name: "List",
    draws: "Flutter, React Native, Android",
    code: "ListView(children: skills.map(SkillTile.new).toList())",
    offset: 3,
  },
  {
    id: "button",
    name: "Button",
    draws: "Hire me, goes to Contact",
    code: "FloatingActionButton(onPressed: contactJay)",
    offset: 4,
  },
];
