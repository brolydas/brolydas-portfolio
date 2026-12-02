/**
 * Everything you'd change lives here: who she is, the words, and the crowd of coloured cursors that builds the
 * hero when the page opens. Colours are in globals.css (--c1 … --c6).
 */
export const SITE = {
  logo: "mira.sen",
  title: "Mira Sen — designer of brands, sites and small delights",
  description: "Mira Sen is an independent designer: brand identities, websites and motion for people with something to say.",
  nav: ["Work", "About", "Services", "Contact"],
  talk: "Say hello",
  /** her name: the first name is set huge behind her, the full name in the hello line */
  first: "Mira",
  name: "Mira Sen",
  hello: "Hi, I'm Mira",
  /** the line under the hello; [brackets] put a word in a colour block, {braces} give it a highlighter mark */
  line: ["I design [brands]", "people {fall for.}"],
  intro: "Independent designer working with clients worldwide. Identities, websites and motion for founders, makers and anyone with a good idea.",
  primary: { label: "See my work", href: "#work" },
  secondary: { label: "About me", href: "#about" },
  /** the comments pinned round her, like notes in a shared file (each in a cursor colour) */
  notes: ["Brand identity", "Web design", "Motion"],
  available: "Taking new projects for spring",
  /** the numbers, each counted up by a cursor */
  stats: [
    { value: 40, suffix: "+", label: "projects shipped" },
    { value: 6, suffix: "", label: "awards" },
    { value: 3, suffix: "", label: "years freelancing" },
  ],
  /**
   * Her portrait: a cut-out on a transparent background (PNG or WebP), about 1024 × 1536, waist up.
   * Leave it empty to show the drawn stand-in.
   */
  portrait: "https://smartduke.studio/demo/crew-colour/portrait.webp",
  version: "© 2026 Mira Sen",
  /** the people in the avatar stack (initials) */
  team: ["MK", "KO", "AN", "RV", "LU"],
  /** how many cursors build the hero, and how many layers the status counts */
  agents: 20,
  layers: 248,
};

/** the brands in the moving strip under the hero */
export const CLIENTS = ["Fizz Club", "Orbit", "Sunday Seeds", "Kite", "Northline", "Mosaic", "Pebble", "Lumo", "Okra", "Hatch"];

/**
 * The work grid. `img` is a cover in public/work/ (3:2 works best; leave it empty for a colour stand-in), `tone`
 * is the colour behind it (1–6, the --c colours), `kind` the filter it sits under.
 */
export const WORK = [
  { id: "fizz-club", name: "Fizz Club", kind: "Packaging", what: "A soda brand that tastes like a summer holiday", year: 2026, tone: 2, img: "https://smartduke.studio/demo/crew-colour/work/fizz-club.webp" },
  { id: "orbit", name: "Orbit Bank", kind: "Digital", what: "A banking app people open for fun", year: 2026, tone: 4, img: "https://smartduke.studio/demo/crew-colour/work/orbit-bank.webp" },
  { id: "sunday-seeds", name: "Sunday Seeds", kind: "Packaging", what: "Seed packets that sell the weekend", year: 2025, tone: 5, img: "https://smartduke.studio/demo/crew-colour/work/sunday-seeds.webp" },
  { id: "kite", name: "Kite Coffee", kind: "Brand", what: "A roaster with a loud, kind voice", year: 2025, tone: 6, img: "https://smartduke.studio/demo/crew-colour/work/kite-coffee.webp" },
  { id: "northline", name: "Northline", kind: "Brand", what: "Identity and launch film for a running brand", year: 2024, tone: 1, img: "https://smartduke.studio/demo/crew-colour/work/northline.webp" },
  { id: "mosaic", name: "Mosaic Museum", kind: "Digital", what: "Site, posters and wayfinding for a new museum", year: 2024, tone: 3, img: "https://smartduke.studio/demo/crew-colour/work/mosaic-museum.webp" },
];
export const FILTERS = ["All", "Brand", "Digital", "Packaging"];

/** about her: the photo, the lead, a few facts and the tools she lives in */
export const ABOUT = {
  photo: "https://smartduke.studio/demo/crew-colour/about.webp",
  lead: "I'm Mira. I started drawing logos for friends' bands at fifteen and never stopped. Today I help founders and makers turn a good idea into a brand people remember, from the first sketch to the last pixel.",
  facts: [["Based in", "Wherever the wifi is"], ["Designing since", "2021"], ["Speaks", "English · Hindi · Bad French"], ["Currently", "Fizz Club, season two"]],
  tools: ["Figma", "Illustrator", "After Effects", "Framer", "Procreate", "Blender"],
};

/** what she does: one colour tile each */
export const SERVICES = [
  { title: "Brand identity", text: "Names, logos and the voice that holds them together.", items: ["Logo", "Visual identity", "Guidelines"], tone: 2 },
  { title: "Websites", text: "Sites that feel as good as they look, built to launch.", items: ["Web design", "Framer", "Landing pages"], tone: 1 },
  { title: "Motion", text: "Logos that move and launch films with a wink.", items: ["Logo animation", "Social", "Launch films"], tone: 4 },
  { title: "Packaging", text: "Shelf presence for brands that refuse to whisper.", items: ["Packaging", "Print", "Merch"], tone: 3 },
];

/** how a project with her goes, one card per step on the sideways track */
export const STEPS = [
  { title: "Say hello", text: "Tell me what you're making. We talk for half an hour and I send you a plan and a price the same week.", out: "Call · Plan · Quote", tone: 5 },
  { title: "Explore", text: "Three directions, rough and fast. We pick one together, or mash two into something better.", out: "Moodboards · Sketches", tone: 6 },
  { title: "Make", text: "The chosen idea made real: logo, site, packaging, motion, with you looking over my shoulder the whole way.", out: "Identity · Site · Motion", tone: 2 },
  { title: "Launch", text: "Every file, a simple guide and a launch-day checklist. I stay on call for the first month.", out: "Files · Guide · Launch", tone: 1 },
];

/**
 * The people she works with: their first names go on the cursors' tags, in this order, and each person's colour
 * (the --c colours in turn) is the colour of their cursor.
 */
export const TEAM = [
  { name: "Mei Tanaka" }, { name: "Kofi Mensah" }, { name: "Ana Ribeiro" }, { name: "Ravi Iyer" },
  { name: "Lu Chen" }, { name: "Sami Haddad" }, { name: "Ines Costa" }, { name: "Tomás Vidal" },
];

export const QUOTES = [
  { text: "Mira gave us a brand our customers photograph. Sales doubled in the first summer and the cans became the ad.", who: "Lena Fischer", role: "Founder, Fizz Club", tone: 2 },
  { text: "She designed the app with our engineers, not for them. It shipped on time and people actually like opening their bank.", who: "David Osei", role: "Product lead, Orbit Bank", tone: 4 },
  { text: "Fast, funny and frighteningly organised. The museum opened with the whole city wearing our tote bags.", who: "Clara Mendes", role: "Director, Mosaic Museum", tone: 3 },
];

export const CONTACT = {
  big: ["Let's make", "something [lovely]."],
  line: "Tell me what you're making. I reply within a day, usually with too many ideas.",
  email: "hello@mirasen.design",
  zone: "Asia/Kolkata",
  city: "My time",
  socials: [["Instagram", "#"], ["LinkedIn", "#"], ["Behance", "#"], ["Dribbble", "#"]],
};
