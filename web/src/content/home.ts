// Every visible text of the marketing site (home, nav, footer, rank, contact).
// Change words here: the components only read this file.
// British English: "practise" is the verb, "practice" the noun.

export type Role = "dancer" | "coach";

export const nav = {
  links: [
    { href: "#clip", label: "The clip" },
    { href: "#lesson", label: "The lesson" },
    { href: "#ready", label: "Readiness" },
    { href: "#app", label: "Between lessons" },
    { href: "#coachside", label: "For coaches" },
  ],
  contact: "Contact",
  cta: "Join the waitlist",
  home: "Home",
};

export const hero = {
  pickerLabel: "I am",
  picks: { dancer: "I’m a dancer", coach: "I’m a coach" } satisfies Record<Role, string>,
  dancer: {
    before: "Your coach teaches.",
    lead: "We capture every",
    // First word is the one screen readers hear; the list loops back to it.
    words: ["correction.", "input.", "tip.", "metaphor.", "comment.", "drill.", "cue."],
    after: "You never forget.",
    sub: "Every correction from your lessons becomes a focus point.",
  },
  coach: {
    before: "You teach.",
    lead: "We show you what they",
    words: ["practise.", "ask.", "struggle with.", "improve."],
    after: "You know before they say hi.",
    sub: "Every lesson starts exactly where it needs to.",
  },
};

export const waitlistForm = {
  emailLabel: "Email address",
  placeholder: "Your email",
  submit: "Join the waitlist",
  sending: "Joining…",
  networkError: "Network error. Try again.",
  genericError: "Something went wrong. Try again.",
};

export const clip = {
  eyebrow: "The clip",
  title: "Clip it on. Teach.",
  titleEnd: "That’s it.",
  imageAlt: "The InBetween clip",
  // "21 h" and "64 GB" come from the manufacturer: to confirm on the final firmware.
  specs: [
    { value: "21 h", label: "of recording", number: true },
    { value: "No phone needed", label: "it records on its own", number: false },
    { value: "64 GB", label: "of lessons", number: true },
    { value: "Syncs after class", label: "straight to the app", number: false },
  ],
};

export const lesson = {
  live: "Inside the lesson · live",
  quotes: [
    {
      before:
        "Coming out of that walk your back hip isn’t opening. You’re leaving the leg behind instead of using the standing leg to drive it through. ",
      key: "Open the back hip earlier, every single step.",
      after: "",
    },
    {
      before:
        "On the 4 and 1 your spine stops moving completely. I need to see you travel through it, not freeze. ",
      key: "Move the spine, then stop it.",
      after: " That contrast is everything.",
    },
    {
      before:
        "The back leg isn’t finishing the line. You’re bending the knee before the foot is straight. ",
      key: "Foot and knee straight first, then you settle.",
      after: "",
    },
  ],
  title: ["Said once.", "Kept for good."],
  sub: "3 corrections in. 3 focus points out.",
  cards: [
    { eyebrow: "Focus point 01", title: "Open the back hip", text: "Standing leg drives. Back hip follows through." },
    { eyebrow: "Focus point 02", title: "Spine on the 4 and 1", text: "Move it. Then stop it. Contrast is the point." },
    { eyebrow: "Focus point 03", title: "Finish the leg line", text: "Straight foot first. Then bend." },
  ],
};

export const readiness = {
  eyebrow: "Readiness",
  // Ends at 100 here; the app screens further down show 71 (open point).
  value: 100,
  caption: "ready for your next lesson",
  worked: ["1 focus point worked", "2 focus points worked", "3 focus points worked"],
  notes: [
    { title: "Work your focus points.", text: "That is what moves the number." },
    { title: "Your coach sees it too.", text: "Before you walk back in." },
  ],
};

export const between = {
  eyebrow: "Between two lessons",
  title: "Every session counts.",
  stats: [
    { value: 38, unit: "min", label: "practised this week" },
    { value: 10, unit: "weeks", label: "streak" },
    { value: 71, unit: "/100", label: "momentum" },
  ],
  ai: {
    eyebrow: "AI coach",
    title: "Ask anything.",
    bubbles: [
      { from: "app", text: "One focus point left before your next lesson: Stay Left. Five minutes would do it." },
      { from: "user", text: "Remind me what my coach said" },
      {
        from: "app",
        text: "Keep your left hip to his right hip through the whole pivot. If you end up in front of him, your first step was too big.",
        source: "From your lesson · Tue 17 Nov",
      },
    ],
  },
  summary: {
    eyebrow: "Lesson summary",
    meta: "Tue 17 Nov · Private couple lesson · with your coach",
    title: "Samba: bounce from the knees, stay on his left",
    tabs: [
      { label: "Summary" },
      { label: "Focus points", count: 3 },
      { label: "Notes", count: 1 },
    ],
    lessonLabel: "The lesson",
    lesson:
      "Your coach kept coming back to two ideas all lesson. First, your samba bounce has to come from the knees, not the hip. Second, in the pivots, you need to stay on your partner’s left.",
    keyLabel: "Key points",
    keys: [
      {
        title: "The bounce",
        points: ["It starts in the knees, not the hip.", "The thighs rise because the knees go forward."],
        quote: "“Like someone kicking the back of your knees.”",
        warn: false,
      },
      {
        title: "Position and connection",
        points: ["Stay on his left in the pivots.", "Connect your centres in the ronde."],
        quote: "“A pantomime wall.”",
        warn: false,
      },
      {
        title: "Watch out for",
        points: ["Stepping in front of him in the pivot.", "Going up and down in the zigzags."],
        warn: true,
      },
    ],
    nextLabel: "Next lesson.",
    next: "Keep drilling the knee-driven bounce until your legs do it without you thinking about it.",
  },
};

export const pocket = {
  title: "All of it, in your pocket.",
  titleCoach: "And in your coach’s.",
};

export const coachSide = {
  eyebrow: "And on your coach’s side",
  title: "Everyone, at a glance.",
  readiness: 73,
  readinessLabel: ["group readiness", "6 students"],
  chip: { strong: "3 need you", text: "1 to validate · 2 questions" },
  columns: ["Student", "Readiness"],
  // Demo names: to confirm.
  students: [
    { name: "Priya Raman", status: "On track · yesterday", value: 100 },
    { name: "Daniel Okafor", status: "On track · today", value: 100 },
    { name: "Alina Costa", status: "1 focus point left", value: 71 },
    { name: "Sofia Ricci", status: "On track · 2 days ago", value: 60 },
    { name: "Nina Farrow", status: "On track · yesterday", value: 57 },
    { name: "Chloé Fontaine", status: "On track · 2 days ago", value: 50 },
  ],
};

export const beta = {
  eyebrow: "Private beta, 2026",
  title: "Built with coaches, in real lessons.",
  stats: [
    { value: 9, label: "coaches" },
    { value: 20, label: "dancers" },
    { value: 84, label: "lessons recorded" },
    { value: 216, label: "focus points sent" },
  ],
};

export const finalCta = {
  eyebrow: "Launching in 2027",
  title: ["Never lose", "a correction again."],
};

export const footer = {
  // Tagline still under discussion with Alexandra.
  tagline: "InBetween: where the progress happens.",
  links: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
  ],
  instagram: "https://instagram.com/useinbetween",
  // To confirm.
  linkedin: "https://www.linkedin.com/company/inbetweenapp",
  copyright: "© InBetween Technologies Ltd 2026",
};

export const rank = {
  eyebrow: "You’re on the list",
  label: "Your rank",
  of: "of",
  audience: { dancer: "dancers & coaches", coach: "coaches & dancers" } satisfies Record<Role, string>,
  title: "Every friend bumps you",
  titleGold: "10 places.",
  sub: "Share your link. When someone joins through it, you move up. We invite the top of the list first.",
  copy: "Copy referral link",
  copied: "Copied",
  share: { whatsapp: "WhatsApp", x: "X / Twitter", email: "Email" },
  shareText:
    "I just joined the InBetween waitlist — a quieter tool for dancers and coaches. Join through my link:",
  emailSubject: "Join me on the InBetween waitlist",
  friends: "Friends joined",
  climbed: "Places climbed",
  empty: "No friends yet. Share the link to start climbing.",
};

export const contact = {
  title: "Get in touch",
  sub: "A question, an idea, a partnership. We read everything.",
  name: "Name",
  email: "Email",
  message: "Message",
  messagePlaceholder: "What’s on your mind?",
  send: "Send message",
  sending: "Sending…",
  close: "Close",
  orWrite: "Or write to",
  address: "hello@useinbetween.com",
  sentTitle: "Message sent",
  sentSub: "We’ll get back to you as soon as possible.",
  networkError: "Network error. Try again.",
  genericError: "Something went wrong. Try again.",
};

export const meta = {
  title: "InBetween — Your coach teaches. You never forget.",
  description:
    "Your coach teaches. We capture every correction. You never forget. Every correction from your Latin & Ballroom lessons becomes a focus point.",
};
