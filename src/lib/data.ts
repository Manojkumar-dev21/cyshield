// All editable symposium content lives here.

export const symposium = {
  name: "CYSHIELD",
  kind: "A Technical Symposium",
  department: "Department of Computer Science with Cybersecurity",
  college: "Hindusthan College of Arts & Science",
  collegeShort: "HICAS",
  collegeLines: [
    "An Autonomous Institution",
    "Affiliated to Bharathiar University",
    "Accredited by NAAC | An ISO Certified Institution",
  ],
  date: "Tuesday, 22 December 2026",
  time: "9 AM – 4 PM",
  venue: "Bharathiar Hall",
  address: "Bharathiar Hall, Avinashi Road, Behind Nava India, Udayampalayam, Coimbatore – 641028",
  tagline: "Think Smart. Stay Secure.",
  registerUrl: "https://forms.gle/84EuT58efXSecLmn9",
  hod: "Dr. Marynal S. Eastaff",
  hodRole: "Head · CS with Cyber Security",
  email: "cyshield@example.com", // TODO: real contact
  phone: "+91 00000 00000", // TODO: real contact
};

export type Coordinator = {
  name: string;
  phone: string;
};

export const eventCoordinators: Coordinator[] = [
  { name: "Mrs. S. Jowana Dhirshal", phone: "9514212588" },
  { name: "Mrs. S. Sreevidhyaa", phone: "9342592332" },
];

export const studentCoordinators: Coordinator[] = [
  { name: "Dharan E", phone: "8056080873" },
  { name: "Rishidharan S.", phone: "9360939909" },
  { name: "Venus Vignesh S.", phone: "9360612917" },
];

export const aboutContent = {
  paragraphs: [
    "Our Department of Computer Science with Cyber Security equips you with the essential skills to safeguard businesses and organizations against cyber threats in today’s data-centric landscape. You'll develop a security-oriented mindset, learn to assess system vulnerabilities, apply security measures effectively, and solve computing challenges.",
    "Moreover, you'll enhance your communication skills to collaborate with peers and clients. Our program also provides a comprehensive understanding of legal and ethical principles crucial for making sound decisions in computing. The course in our curriculum is designed to help students achieve specific learning objectives to acquire the up-to-date technical knowledge and develop the skills needed for a successful start to careers in the computing industry.",
  ],
  vision:
    "To empower future cybersecurity professionals with a security-first mindset, ethical grounding, and technical mastery to defend an evolving digital world.",
  mission:
    "To deliver up-to-date computing and security education that trains students to assess vulnerabilities, apply effective defenses, collaborate with integrity, and launch impactful careers in the computing industry.",
};

// Images generated in Gemini (see GEMINI_IMAGE_PROMPTS.md).
// Save the PNG into /public/images/ and set the path here, e.g. "/images/mascot.png".
// While a value is null, the built-in pixel art is shown instead.
export const images: {
  mascot: string | null;
  ctf: string | null;
  prompting: string | null;
  posterDesign: string | null;
  forensic: string | null;
  hicasLogo: string | null;
  cyshieldLogo: string | null;
} = {
  mascot: "/images/mascot.png",
  ctf: "/images/ctf.png",
  prompting: "/images/prompting.png",
  posterDesign: "/images/poster-design.png",
  forensic: "/images/forensic.png",
  hicasLogo: "/images/hicas-logo.png",
  cyshieldLogo: "/images/cyshield-logo.png",
};

export type EventId = "ctf" | "prompting" | "poster-design" | "forensic";

export type EventInfo = {
  id: EventId;
  title: string;
  displayTitle: string;
  subtitle: string;
  pitch: string;
  team: string;
  duration: string;
  rules: string[];
};

export const events: EventInfo[] = [
  {
    id: "ctf",
    title: "CTF",
    displayTitle: "Capture The Flag",
    subtitle: "Capture The Flag",
    pitch:
      "Break into puzzles across web, cryptography, forensics, OSINT and reverse engineering. Every solved challenge gives you a flag. The team with the most points takes the win.",
    team: "Team of 3",
    duration: "2 hours",
    rules: [
      "Teams of 3 members. A participant can be in only one team per event.",
      "Flags follow the format CYSHIELD{...} and must be submitted on the event platform.",
      "Points are based on challenge difficulty. Ties are broken by the earliest final submission.",
      "Attacking the scoring platform, the network or other teams leads to immediate disqualification.",
      "Sharing flags or hints between teams is not allowed.",
      "Internet access is allowed for research; AI tools are allowed unless a challenge says otherwise.",
      "Bring your own laptop with a working browser. Kali Linux or similar tools are recommended.",
      "The judges' decision is final.",
    ],
  },
  {
    id: "prompting",
    title: "PROMPTING",
    displayTitle: "Prompting",
    subtitle: "Craft prompts. Solve challenges.",
    pitch:
      "Talk your way to the answer. Write prompts that make AI models produce exact outputs, generate target images and bypass guarded bots in a series of timed rounds.",
    team: "Team of 2",
    duration: "1.5 hours",
    rules: [
      "Teams of 2 members. Solo registrations are not accepted.",
      "Only the AI tools provided or approved by the organisers may be used.",
      "Each round has a fixed time limit. Late submissions are not scored.",
      "Prompts must be written by the participants; pre-written prompt libraries are not allowed.",
      "Scoring considers accuracy of output, number of attempts and prompt efficiency.",
      "Offensive, harmful or inappropriate prompts lead to disqualification.",
      "Bring your own laptop with a working browser.",
      "The judges' decision is final.",
    ],
  },
  {
    id: "poster-design",
    title: "POSTER DESIGN",
    displayTitle: "Poster Design",
    subtitle: "Design with impact. Defend visually.",
    pitch:
      "Create original, high-impact cybersecurity awareness posters around a live theme. Combine layout, typography, and clear security storytelling to win.",
    team: "Team of 2",
    duration: "1.5 hours",
    rules: [
      "Teams of 2 members. Solo registrations are not accepted.",
      "The poster theme will be announced on the spot at the start of the event.",
      "Design tools such as Canva, Photoshop, Illustrator or Figma may be used; pre-made templates are not allowed.",
      "Final posters must be exported in high-resolution PNG or PDF before time ends.",
      "Plagiarism or reusing stock templates leads to immediate disqualification.",
      "Bring your own laptop with your design tools ready.",
      "Judging considers originality, visual clarity and relevance to the theme.",
      "The judges' decision is final.",
    ],
  },
  {
    id: "forensic",
    title: "FORENSIC",
    displayTitle: "Forensic",
    subtitle: "Investigate clues. Trace the breach.",
    pitch:
      "Step into incident response. Examine logs, network captures, memory dumps and hidden file artifacts to reconstruct the attack timeline and uncover the evidence.",
    team: "Team of 3",
    duration: "2 hours",
    rules: [
      "Teams of 3 members. A participant can be in only one team per event.",
      "Case files and evidence artifacts will be provided at the start of the round.",
      "Document your findings clearly and submit verified answers within the time limit.",
      "Sharing clues, evidence or answers between teams is not allowed.",
      "Bring your own laptop with analysis tools (e.g. Wireshark, Autopsy, Python or Linux utilities).",
      "Tampering with event systems or other teams leads to immediate disqualification.",
      "Ties are broken by the earliest accurate submission.",
      "The judges' decision is final.",
    ],
  },
];

export const generalRules = [
  "Open to all UG and PG students. A valid college ID card is mandatory.",
  "Participants must report at the venue 30 minutes before the event starts.",
  "A participant may register for multiple events if timings permit.",
  "On-spot registration is subject to availability.",
  "Certificates will be given to all participants; winners receive prizes.",
  "Organisers reserve the right to change rules or schedule if required.",
];
