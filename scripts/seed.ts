/**
 * Seeds the demo real-estate content: uploads images, plans and brochures to S3,
 * then writes page content and projects to MongoDB.
 *
 *   npm run seed            add anything that is missing (keeps your edits)
 *   npm run seed -- --reset overwrite page content and demo projects with the originals
 */
import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import mongoose from "mongoose";
import sharp from "sharp";
import { connectDB } from "../lib/db";
import { ContentModel, ProjectModel } from "../lib/models";
import type { ContentMap, Project } from "../lib/types";
import { floorPlanSvg, LAYOUTS, masterPlanSvg } from "./plans";

const RESET = process.argv.includes("--reset");
const BUCKET = process.env.AWS_S3_BUCKET!;
const REGION = process.env.AWS_REGION!;
const PREFIX = `${process.env.AWS_S3_PREFIX || "realestate"}/seed`;
const s3 = new S3Client({ region: REGION });
const urlFor = (key: string) => `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;

async function put(key: string, body: Uint8Array | string, contentType: string, overwrite = false) {
  if (!overwrite) {
    try {
      await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
      return urlFor(key);
    } catch { /* not there yet */ }
  }
  await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType, CacheControl: "public, max-age=31536000" }));
  return urlFor(key);
}

// ---------- images (Unsplash, free to use) ----------
const PHOTOS = {
  heroDusk: "1600585154340-be6161a56a0c", villaPool: "1613490493576-7fde63acd811", towerBlue: "1545324418-cc1a3fa10c00",
  towerBalcony: "1460317442991-0ec209397118", towerModern: "1515263487990-61b07816b324", towerBrick: "1574362848149-11496d93a7c7",
  towerWhite: "1479839672679-a46483c0e7c8", facade: "1448630360428-65456885c650", facadeAbstract: "1488972685288-c3fd157d7c7a",
  skyscrapers: "1486406146926-c627a92ad1ab", skyline: "1460472178825-e5240623afd5", commercial: "1574958269340-fa927503f3dd",
  aerial: "1565402170291-8491f14678db", office1: "1497366216548-37526070297c", office2: "1497366811353-6870744d04b2",
  meeting: "1556761175-5973dc0f32e7", villaWhite: "1600596542815-ffad4c1539a9", villaGlass: "1580587771525-78b9dba3b914",
  villaPatio: "1582268611958-ebfd161ef9cf", villaTropical: "1512917774080-9991f1c4c750", villaWood: "1600047509807-ba8f99d2cdde",
  houseDusk: "1568605114967-8130f3a36994", houseLawn: "1570129477492-45c003edd2be", houseBrick: "1605276374104-dee2a0ed3cd6",
  houseSuburb: "1592595896551-12b371d546d5", townhouses: "1567496898669-ee935f5f647a", living1: "1600210492486-724fe5c67fb0",
  living2: "1600607687939-ce8a6c25118c", living3: "1618221195710-dd6b41faaea6", living4: "1522708323590-d24dbb6b0267",
  living5: "1554995207-c18c203602cb", living6: "1502672260266-1c1ef2d93688", living7: "1501183638710-841dd1904471",
  kitchen: "1484154218962-a197022b5858", bedroom1: "1600607687644-c7171b42498f", bedroom2: "1590490360182-c33d57733427",
  bath: "1600566752355-35792bedcfea", stair: "1600573472550-8090b5e0745e", pool: "1576013551627-0cc20b96c2a7",
  gym: "1534438327276-14e5300c3a48", drafting: "1503387762-592deb58ef4e", construction1: "1504307651254-35680f356dfd",
  construction2: "1541888946425-d81bb19240f5", chairman: "1472099645785-5658abf4ff4e", md: "1438761681033-6461ffad8d80",
  design: "1500648767791-00dcc994a43e", sales: "1494790108377-be9c29b29330", client1: "1507003211169-0a1dd7228f2d",
  client2: "1544005313-94ddf0286df2", client3: "1506794778202-cad84cf45f1d",
} as const;
type PhotoName = keyof typeof PHOTOS;

const img: Record<string, string> = {};
const jpgBytes: Record<string, Uint8Array> = {};

async function uploadPhotos() {
  const names = Object.keys(PHOTOS) as PhotoName[];
  let done = 0;
  for (let i = 0; i < names.length; i += 6) {
    await Promise.all(
      names.slice(i, i + 6).map(async (name) => {
        const portrait = ["chairman", "md", "design", "sales", "client1", "client2", "client3"].includes(name);
        const res = await fetch(`https://images.unsplash.com/photo-${PHOTOS[name]}?w=${portrait ? 800 : 2000}&q=78&fm=jpg&fit=crop`);
        if (!res.ok) throw new Error(`Could not download ${name}: ${res.status}`);
        const bytes = new Uint8Array(await res.arrayBuffer());
        jpgBytes[name] = bytes;
        img[name] = await put(`${PREFIX}/images/${name}.jpg`, bytes, "image/jpeg");
        process.stdout.write(`\r  images ${++done}/${names.length}`);
      })
    );
  }
  console.log();
}
const I = (n: PhotoName) => img[n];
const gallery = (...items: [PhotoName, string][]) => items.map(([n, caption]) => ({ url: I(n), caption }));

// ---------- plans ----------
async function plan(slug: string, file: string, svg: string) {
  return put(`${PREFIX}/plans/${slug}-${file}.svg`, svg, "image/svg+xml", true);
}

// ---------- brochure PDF ----------
const pdfText = (s: string) => s.replace(/₹\s?/g, "Rs. ").replace(/[^\n\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022]/g, "");

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(test, size) > width && line) { lines.push(line); line = word; } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

async function brochure(p: SeedProject, company: ContentMap["settings"]) {
  const doc = await PDFDocument.create();
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.08, 0.09, 0.1), brass = rgb(0.64, 0.48, 0.27), muted = rgb(0.42, 0.44, 0.47), paper = rgb(0.97, 0.96, 0.93);
  const W = 842, H = 595;
  const half = W / 2 - 20;
  // pdf-lib can't clip images, so crop each photo to its exact frame first.
  const frame = async (name: PhotoName, w: number, h: number) =>
    doc.embedJpg(await sharp(jpgBytes[name]).resize(Math.round(w * 2), Math.round(h * 2), { fit: "cover" }).jpeg({ quality: 80 }).toBuffer());
  const cover = await frame(p.cover, W, H);
  const second = await frame(p.gallery[1]?.[0] ?? p.cover, half, H);
  const third = await frame(p.gallery[2]?.[0] ?? p.cover, half, H);
  const T = (page: PDFPage, s: string, x: number, y: number, size: number, font: PDFFont, color = ink) =>
    page.drawText(pdfText(s), { x, y, size, font, color });

  // 1. Cover
  let page = doc.addPage([W, H]);
  page.drawImage(cover, { x: 0, y: 0, width: W, height: H });
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: ink, opacity: 0.45 });
  page.drawRectangle({ x: 0, y: 0, width: W, height: 200, color: ink, opacity: 0.6 });
  T(page, company.siteName.toUpperCase(), 48, H - 60, 11, bold, rgb(1, 1, 1));
  T(page, p.data.status.toUpperCase() + " PROJECT", 48, 150, 10, bold, rgb(0.79, 0.65, 0.46));
  T(page, p.data.title, 46, 95, 54, serif, rgb(1, 1, 1));
  T(page, `${p.data.tagline}  ·  ${p.data.location}, ${p.data.city}`, 48, 60, 13, sans, rgb(0.9, 0.9, 0.9));

  // 2. Overview + facts
  page = doc.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: paper });
  page.drawImage(second, { x: W - half, y: 0, width: half, height: H });
  T(page, "OVERVIEW", 48, H - 64, 10, bold, brass);
  T(page, p.data.title, 48, H - 110, 34, serif);
  let y = H - 150;
  for (const line of wrap(pdfText(p.data.overview.replace(/\n\s*\n/g, "\n\n")), sans, 10.5, W / 2 - 90)) {
    T(page, line, 48, y, 10.5, sans, muted);
    y -= 16;
  }
  y -= 14;
  const facts: [string, string][] = [
    ["Price", p.data.price], ["Configurations", p.data.configurations], ["Carpet area", p.data.area],
    ["Possession", p.data.possession], ["Land parcel", p.data.landArea], ["Units", p.data.units],
  ];
  facts.forEach(([k, v], i) => {
    const x = 48 + (i % 2) * 175, fy = y - Math.floor(i / 2) * 44;
    T(page, k.toUpperCase(), x, fy, 8, bold, brass);
    T(page, v, x, fy - 16, 12, serif);
  });

  // 3. Amenities + highlights
  page = doc.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: ink });
  T(page, "AMENITIES", 48, H - 64, 10, bold, rgb(0.79, 0.65, 0.46));
  T(page, "Everything you need, within the gates", 48, H - 108, 30, serif, rgb(1, 1, 1));
  p.data.amenities.forEach((a, i) => {
    const x = 48 + (i % 3) * 170, ay = H - 170 - Math.floor(i / 3) * 30;
    page.drawCircle({ x: x + 3, y: ay + 3.5, size: 2.5, color: rgb(0.79, 0.65, 0.46) });
    T(page, a.name, x + 14, ay, 11.5, sans, rgb(0.92, 0.92, 0.92));
  });
  T(page, "HIGHLIGHTS", 600, H - 64, 10, bold, rgb(0.79, 0.65, 0.46));
  y = H - 108;
  for (const h of p.data.highlights) {
    for (const [i, line] of wrap(pdfText(h), sans, 11, 200).entries()) {
      T(page, (i ? "   " : "—  ") + line, 600, y, 11, sans, rgb(0.92, 0.92, 0.92));
      y -= 16;
    }
    y -= 8;
  }

  // 4. Contact
  page = doc.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: paper });
  T(page, "BOOK A SITE VISIT", 48, H - 64, 10, bold, brass);
  T(page, company.siteName, 48, H - 120, 40, serif);
  [company.phone, company.email, company.address].forEach((line, i) => T(page, line, 48, H - 180 - i * 24, 13, sans, ink));
  if (p.data.rera) T(page, `RERA: ${p.data.rera}`, 48, 90, 10, sans, muted);
  page.drawImage(third, { x: W - half, y: 0, width: half, height: H });
  wrap("Images are artistic impressions. Specifications, prices and plans are indicative and subject to change. This is a demo brochure generated for a sample website.", sans, 9, W / 2 - 90)
    .forEach((line, i) => T(page, line, 48, 60 - i * 13, 9, sans, muted));

  const bytes = await doc.save();
  return put(`${PREFIX}/brochures/${p.data.slug}-brochure.pdf`, bytes, "application/pdf", true);
}

// ---------- content ----------
const SETTINGS: ContentMap["settings"] = {
  siteName: "Arcvale",
  logoUrl: "",
  tagline: "Developers since 1998",
  phone: "+91 98765 43210",
  email: "hello@arcvale.example",
  whatsapp: "+91 98765 43210",
  address: "Arcvale House, 4th Floor, Baner Road, Pune 411045",
  officeHours: "Mon – Sat, 10:00 am – 7:00 pm",
  footerAbout: "Arcvale designs and builds homes and workplaces that age gracefully: considered architecture, honest materials and on-time delivery across Pune, Mumbai and Bengaluru.",
  seoDescription: "Arcvale Developers: premium apartments, villas and offices in Pune, Mumbai and Bengaluru. Explore ongoing, upcoming and completed projects.",
  socials: { facebook: "https://facebook.com", instagram: "https://instagram.com", linkedin: "https://linkedin.com", youtube: "https://youtube.com", x: "" },
};

const content = (): Omit<ContentMap, "settings"> => ({
  home: {
    hero: {
      eyebrow: "Arcvale Developers · Since 1998",
      title: "Homes shaped by light, space and time.",
      subtitle: "Thoughtfully designed residences and workplaces across Pune, Mumbai and Bengaluru, built to the highest standard and delivered on time.",
      images: [I("heroDusk"), I("villaPool"), I("towerBlue")],
      primaryLabel: "Explore projects", primaryLink: "/projects",
      secondaryLabel: "Book a site visit", secondaryLink: "/contact",
    },
    stats: [
      { value: "26+", label: "Years of building" },
      { value: "48", label: "Projects delivered" },
      { value: "12k", label: "Happy families" },
      { value: "18M", label: "Sq.ft developed" },
    ],
    intro: {
      eyebrow: "Who we are",
      title: "We build places people are proud to come home to.",
      text: "For over two decades Arcvale has created residences and workplaces defined by clarity of design and quality of construction. Every project begins with the site: its light, its views, its neighbourhood. We design from there.\n\nWe partner with leading architects, use materials chosen to last, and hold ourselves to timelines our customers can plan their lives around.",
      image: I("drafting"),
      points: ["RERA-registered projects", "Award-winning architecture", "On-time possession record", "Transparent pricing"],
    },
    featured: {
      eyebrow: "Featured projects",
      title: "Signature addresses",
      text: "A selection of our most sought-after developments, from city high-rises to quiet hillside villas.",
    },
    why: {
      eyebrow: "Why Arcvale",
      title: "Built on trust, delivered with care.",
      items: [
        { icon: "award", title: "Design-led", text: "Architecture that puts light, ventilation and privacy first, with layouts that waste no space." },
        { icon: "verified", title: "Quality assured", text: "Third-party audited construction, premium materials and a five-year structural warranty." },
        { icon: "clock", title: "On-time delivery", text: "Over 90% of our projects handed over on or before the promised possession date." },
        { icon: "trust", title: "Transparent dealing", text: "Clear pricing, clean titles and RERA-registered projects. No surprises at handover." },
      ],
    },
    testimonials: {
      eyebrow: "Homeowner stories",
      title: "In their words",
      items: [
        { quote: "From the first site visit to the day we got our keys, the Arcvale team was transparent and responsive. The build quality is exceptional.", name: "Rohan Mehta", role: "Homeowner, Greenfield Enclave", image: I("client1") },
        { quote: "We were handed over two months early. The clubhouse and gardens feel like a resort, and our kids love the community.", name: "Ananya Kapoor", role: "Homeowner, Arcvale Crest", image: I("client2") },
        { quote: "Our office at Business Bay has transformed how our team works. Great floor plates, great light, and a superb location.", name: "Vikram Desai", role: "Founder, Northlight Labs", image: I("client3") },
      ],
    },
    cta: {
      title: "Find the home that fits your life.",
      text: "Visit our experience centre, walk through a sample apartment and talk to our team. No pressure, just answers.",
      image: I("houseDusk"),
      buttonLabel: "Schedule a visit",
      buttonLink: "/contact",
    },
  },
  about: {
    hero: { title: "Building for the long run", subtitle: "Twenty-six years, forty-eight projects and one simple belief: a well-made home improves every day lived in it.", image: I("construction2") },
    story: {
      eyebrow: "Our story",
      title: "From a single building to a city-shaping developer.",
      text: "Arcvale began in 1998 with a twelve-apartment building in Aundh, Pune. Our founder, an engineer by training, insisted on doing things properly: clear titles, honest specifications and homes delivered when promised.\n\nThat approach earned the trust of our first families and has guided every project since. Today we develop residential communities, villas and commercial spaces across three cities, while still paying the same attention to detail.\n\nWe work with some of India's most respected architects and landscape designers, and every project is planned around the people who will live and work there.",
      image: I("construction1"),
    },
    mission: { title: "Our mission", text: "To create homes and workplaces of lasting quality that are a pleasure to live in, and to deliver them with complete transparency." },
    vision: { title: "Our vision", text: "To be the most trusted name in Indian real estate, known for design that endures and promises that are kept." },
    values: {
      eyebrow: "What we stand for",
      title: "Our values",
      items: [
        { icon: "trust", title: "Integrity", text: "Clear titles, honest pricing and full disclosure, always." },
        { icon: "gem", title: "Craftsmanship", text: "Premium materials and finishes, built by skilled hands." },
        { icon: "green", title: "Sustainability", text: "Rainwater harvesting, solar power and green-rated buildings." },
        { icon: "community", title: "Community", text: "Spaces that bring people together and neighbourhoods that grow." },
      ],
    },
    milestones: {
      eyebrow: "Milestones",
      title: "Our journey",
      items: [
        { year: "1998", title: "The beginning", text: "Arcvale is founded in Pune with a 12-apartment residential building in Aundh." },
        { year: "2006", title: "First township", text: "Launch of our first large-format community, with 400 homes across 8 acres." },
        { year: "2012", title: "Expanding to Bengaluru", text: "Our first project outside Maharashtra, a villa community on Sarjapur Road." },
        { year: "2018", title: "Commercial portfolio", text: "We enter the commercial segment with Grade-A office spaces in Hinjewadi." },
        { year: "2024", title: "12,000 families", text: "We cross 12,000 families and 18 million sq.ft of delivered spaces." },
      ],
    },
    team: {
      eyebrow: "Leadership",
      title: "The people behind Arcvale",
      items: [
        { name: "Arvind Kulkarni", role: "Founder & Chairman", image: I("chairman") },
        { name: "Meera Iyer", role: "Managing Director", image: I("md") },
        { name: "Karan Shah", role: "Head of Design", image: I("design") },
        { name: "Priya Nair", role: "Head of Sales", image: I("sales") },
      ],
    },
  },
  contact: {
    hero: { title: "Let's talk", subtitle: "Questions about a project, a site visit, or investing with us? Our team is happy to help.", image: I("office2") },
    intro: { title: "We'd love to hear from you.", text: "Call, email or visit our office. Or leave your details and a relationship manager will reach out within one working day." },
    offices: [
      { name: "Pune (HQ)", address: "Arcvale House, Baner Road, Pune 411045", phone: "+91 98765 43210", email: "pune@arcvale.example" },
      { name: "Mumbai", address: "Level 9, Eastern Business District, Thane West 400601", phone: "+91 98765 43211", email: "mumbai@arcvale.example" },
      { name: "Bengaluru", address: "Arcvale Experience Centre, Whitefield Main Road 560066", phone: "+91 98765 43212", email: "blr@arcvale.example" },
    ],
    mapEmbedUrl: "https://www.google.com/maps?q=Baner+Road,+Pune&output=embed",
    form: { title: "Send us a message", text: "Tell us what you are looking for and we will get back to you shortly." },
  },
  projects: {
    hero: { title: "Our projects", subtitle: "Residences, villas and workplaces at every stage, from upcoming launches to communities already thriving.", image: I("aerial") },
    sections: {
      ongoing: { title: "Ongoing", text: "Under construction and open for booking. Visit the site and see progress for yourself." },
      upcoming: { title: "Upcoming", text: "Launching soon. Register your interest for early access and launch pricing." },
      completed: { title: "Completed", text: "Delivered, occupied and loved. Communities that show what we stand for." },
    },
  },
});

// ---------- projects ----------
type SeedProject = {
  cover: PhotoName;
  gallery: [PhotoName, string][];
  plans: { file: string; title: string; subtitle: string; svg: string }[];
  data: Omit<Project, "_id" | "coverImage" | "gallery" | "plans" | "brochure">;
};

const AMENITIES = {
  residential: [
    ["pool", "Swimming pool"], ["gym", "Fully equipped gym"], ["clubhouse", "Clubhouse"], ["kids", "Kids' play area"],
    ["jogging", "Jogging track"], ["garden", "Landscaped gardens"], ["security", "24×7 security"], ["cctv", "CCTV surveillance"],
    ["parking", "Covered parking"], ["power", "Power backup"], ["amphitheatre", "Amphitheatre"], ["ev", "EV charging"],
    ["sports", "Multipurpose court"], ["library", "Reading lounge"], ["lift", "High-speed lifts"],
  ],
  villa: [
    ["pool", "Private pool"], ["garden", "Private garden"], ["clubhouse", "Club & spa"], ["mountain", "Valley views"],
    ["cycling", "Cycling trails"], ["security", "Gated security"], ["firepit", "Fire pit lounge"], ["dining", "Signature restaurant"],
    ["kids", "Children's farm"], ["solar", "Solar power"],
  ],
  commercial: [
    ["office", "Grade-A floor plates"], ["lift", "Destination lifts"], ["parking", "Multi-level parking"], ["cafe", "Café & food court"],
    ["power", "100% power backup"], ["security", "Access control"], ["green", "IGBC Gold rated"], ["ev", "EV charging"],
    ["community", "Conference centre"], ["wifi", "Smart building"],
  ],
} as const;
const amen = (kind: keyof typeof AMENITIES, n = 99) => AMENITIES[kind].slice(0, n).map(([icon, name]) => ({ icon, name }));

const RES_SPECS = [
  { label: "Structure", value: "Earthquake-resistant RCC frame structure" },
  { label: "Flooring", value: "800×1600 mm vitrified tiles in living and bedrooms; anti-skid tiles in bathrooms" },
  { label: "Kitchen", value: "Granite platform, stainless steel sink, provision for water purifier" },
  { label: "Doors & windows", value: "Laminated main door with digital lock; UPVC sliding windows with mosquito mesh" },
  { label: "Bathrooms", value: "Premium sanitaryware and CP fittings, concealed plumbing" },
  { label: "Electrical", value: "Concealed copper wiring, modular switches, AC points in all rooms" },
];
const mapFor = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;

const base = { featured: false, published: true, progress: 0, rera: "", towers: "", specifications: RES_SPECS, unitTypes: [], nearby: [] };

// Price table and nearby places per project (added to existing projects when those fields are empty).
const u = (type: string, area: string, price: string) => ({ type, area, price });
const n = (name: string, distance: string) => ({ name, distance });
const EXTRA: Record<string, Pick<Project, "unitTypes" | "nearby">> = {
  "arcvale-skyline": {
    unitTypes: [u("2 BHK", "850 sq.ft", "₹1.15 Cr*"), u("2 BHK Large", "960 sq.ft", "₹1.29 Cr*"), u("3 BHK", "1,180 sq.ft", "₹1.55 Cr*"), u("3 BHK Premium", "1,320 sq.ft", "₹1.74 Cr*")],
    nearby: [n("Mumbai–Bengaluru Highway", "5 min"), n("Balewadi High Street", "8 min"), n("Jupiter Hospital", "10 min"), n("Hinjewadi IT Park", "15 min"), n("Pune Airport", "45 min")],
  },
  "the-meridian": {
    unitTypes: [u("3 BHK", "1,650 sq.ft", "₹2.40 Cr*"), u("3 BHK + Study", "1,890 sq.ft", "₹2.78 Cr*"), u("4 BHK", "2,400 sq.ft", "₹3.55 Cr*")],
    nearby: [n("ITPL Tech Park", "5 min"), n("Phoenix Marketcity", "12 min"), n("Whitefield Metro Station", "6 min"), n("Kempegowda Airport", "55 min")],
  },
  "arcvale-business-bay": {
    unitTypes: [u("Office studio", "500 sq.ft", "₹68 L*"), u("Office suite", "1,200 – 2,500 sq.ft", "₹1.6 Cr*"), u("Full floor", "12,000 sq.ft", "On request"), u("Retail (ground)", "350 – 900 sq.ft", "On request")],
    nearby: [n("Hinjewadi Metro Station", "800 m"), n("Wakad", "10 min"), n("Mumbai–Pune Expressway", "15 min"), n("Pune Airport", "50 min")],
  },
  "serenity-villas": {
    unitTypes: [u("4 BHK Villa", "3,800 sq.ft", "₹4.80 Cr*"), u("4 BHK Lake-view Villa", "4,600 sq.ft", "₹6.10 Cr*")],
    nearby: [n("Pawna Lake", "2 min"), n("Lonavala town", "25 min"), n("Mumbai–Pune Expressway", "30 min"), n("Mumbai", "90 min")],
  },
  "arcvale-riverfront": {
    unitTypes: [u("2 BHK", "780 sq.ft", "₹98 L*"), u("3 BHK", "1,180 sq.ft", "₹1.42 Cr*")],
    nearby: [n("EON IT Park", "5 min"), n("World Trade Center Pune", "7 min"), n("Phoenix Marketcity", "15 min"), n("Pune Airport", "20 min")],
  },
  "horizon-heights": {
    unitTypes: [u("3 BHK", "1,240 sq.ft", "₹2.10 Cr*"), u("3 BHK Sky Deck", "1,480 sq.ft", "₹2.58 Cr*")],
    nearby: [n("Eastern Express Highway", "4 min"), n("Viviana Mall", "8 min"), n("Thane Station", "15 min"), n("Mumbai Airport", "50 min")],
  },
  "greenfield-enclave": {
    unitTypes: [u("2 BHK", "820 sq.ft", "Sold out"), u("3 BHK", "1,240 sq.ft", "Sold out")],
    nearby: [n("Hinjewadi IT Park", "12 min"), n("Phoenix Mall Wakad", "6 min"), n("Aditya Birla Hospital", "10 min")],
  },
  "arcvale-crest": {
    unitTypes: [u("3 BHK Row house", "2,100 sq.ft", "Sold out"), u("4 BHK Row house", "2,600 sq.ft", "Sold out")],
    nearby: [n("Sarjapur Road tech corridor", "5 min"), n("International schools", "8 min"), n("Outer Ring Road", "20 min")],
  },
  "oakwood-residency": {
    unitTypes: [u("2 BHK", "760 – 900 sq.ft", "Sold out")],
    nearby: [n("Aundh market", "Walking distance"), n("Pune University", "10 min"), n("Shivajinagar", "15 min")],
  },
};

function projects(): SeedProject[] {
  return [
    {
      cover: "towerBlue",
      gallery: [["towerBlue", "Tower elevation"], ["living2", "Living room"], ["kitchen", "Modular kitchen"], ["bedroom1", "Master bedroom"], ["pool", "Resort-style pool"], ["gym", "Fitness centre"], ["bath", "Designer bathroom"]],
      plans: [
        { file: "master", title: "Master plan", subtitle: "6.5 acres · 4 towers", svg: masterPlanSvg("Arcvale Skyline · Master plan", "6.5 acres · 4 towers · 70% open space", "towers", 4) },
        { file: "2bhk", title: "2 BHK", subtitle: "Carpet 850 sq.ft", svg: floorPlanSvg("2 BHK Residence", "Carpet area 850 sq.ft", LAYOUTS["2bhk"]) },
        { file: "3bhk", title: "3 BHK", subtitle: "Carpet 1,320 sq.ft", svg: floorPlanSvg("3 BHK Residence", "Carpet area 1,320 sq.ft", LAYOUTS["3bhk"]) },
      ],
      data: {
        ...base, title: "Arcvale Skyline", slug: "arcvale-skyline", status: "ongoing", featured: true, order: 1,
        tagline: "Elevated living above Baner", type: "Residential", location: "Baner", city: "Pune",
        price: "₹1.15 Cr onwards", configurations: "2 & 3 BHK", area: "850 – 1,320 sq.ft", possession: "December 2027",
        landArea: "6.5 acres", units: "640 homes", towers: "4 towers, G+32", rera: "DEMO-RERA-PN-0101", progress: 62,
        overview: "Arcvale Skyline rises 32 storeys above Baner, with sweeping views of the Sahyadri hills and the city beyond. Four slender towers sit on a 6.5-acre landscaped estate, with over 70% of the land left open for gardens, courts and walking trails.\n\nEvery home is planned for cross-ventilation and natural light, with generous balconies and no shared walls between apartments. A 40,000 sq.ft clubhouse brings together a pool, gym, co-working lounge and party hall.",
        highlights: ["Only 4 homes per floor", "70% open space", "40,000 sq.ft clubhouse", "5 minutes from Mumbai–Bengaluru Highway", "Vastu-compliant layouts", "IGBC pre-certified green building"],
        amenities: amen("residential"), mapEmbedUrl: mapFor("Baner, Pune"),
      },
    },
    {
      cover: "towerWhite",
      gallery: [["towerWhite", "Façade detail"], ["living3", "Living & dining"], ["living1", "Lounge"], ["bedroom2", "Bedroom"], ["stair", "Duplex staircase"], ["pool", "Infinity pool"]],
      plans: [
        { file: "master", title: "Master plan", subtitle: "4.2 acres · 2 towers", svg: masterPlanSvg("The Meridian · Master plan", "4.2 acres · 2 towers", "towers", 2) },
        { file: "3bhk", title: "3 BHK", subtitle: "Carpet 1,650 sq.ft", svg: floorPlanSvg("3 BHK Residence", "Carpet area 1,650 sq.ft", LAYOUTS["3bhk"]) },
        { file: "4bhk", title: "4 BHK", subtitle: "Carpet 2,400 sq.ft", svg: floorPlanSvg("4 BHK Residence", "Carpet area 2,400 sq.ft", LAYOUTS["4bhk"]) },
      ],
      data: {
        ...base, title: "The Meridian", slug: "the-meridian", status: "ongoing", featured: true, order: 2,
        tagline: "Large-format residences in Whitefield", type: "Residential", location: "Whitefield", city: "Bengaluru",
        price: "₹2.40 Cr onwards", configurations: "3 & 4 BHK", area: "1,650 – 2,400 sq.ft", possession: "June 2028",
        landArea: "4.2 acres", units: "280 homes", towers: "2 towers, G+28", rera: "DEMO-RERA-KA-0207", progress: 38,
        overview: "The Meridian offers just 280 large-format residences across two towers in the heart of Whitefield's technology corridor. Homes start at 1,650 sq.ft, with private lift lobbies and wrap-around decks.\n\nThe podium hosts a 50-metre infinity pool, a spa and an indoor sports arena, all within walking distance of the city's leading tech parks, schools and hospitals.",
        highlights: ["Private lift lobby for every home", "Wrap-around sundecks", "50 m infinity pool", "Walk to ITPL & tech parks", "Smart-home automation", "Only 2 homes per floor"],
        amenities: amen("residential", 12), mapEmbedUrl: mapFor("Whitefield, Bengaluru"),
      },
    },
    {
      cover: "commercial",
      gallery: [["commercial", "Building exterior"], ["office1", "Office floor"], ["office2", "Break-out lounge"], ["meeting", "Collaboration zone"], ["facadeAbstract", "Façade detail"]],
      plans: [
        { file: "master", title: "Site plan", subtitle: "3.1 acres · 2 towers", svg: masterPlanSvg("Arcvale Business Bay · Site plan", "3.1 acres · 2 towers", "towers", 2) },
        { file: "office", title: "Typical floor", subtitle: "Floor plate 24,000 sq.ft", svg: floorPlanSvg("Typical office floor", "Floor plate 24,000 sq.ft", LAYOUTS.office) },
      ],
      data: {
        ...base, title: "Arcvale Business Bay", slug: "arcvale-business-bay", status: "ongoing", featured: true, order: 3,
        tagline: "Grade-A offices in Hinjewadi", type: "Commercial", location: "Hinjewadi Phase 1", city: "Pune",
        price: "₹68 L onwards", configurations: "Offices & retail", area: "500 – 12,000 sq.ft", possession: "March 2027",
        landArea: "3.1 acres", units: "420 offices", towers: "2 towers, G+18", rera: "DEMO-RERA-PN-0318", progress: 71,
        overview: "Arcvale Business Bay brings Grade-A, IGBC Gold-rated office space to Hinjewadi Phase 1, with flexible floor plates from 500 sq.ft studios to 12,000 sq.ft full floors.\n\nDouble-height lobbies, destination-controlled lifts and a landscaped central plaza with cafés make it a place teams want to come to.",
        highlights: ["IGBC Gold pre-certified", "Efficient 24,000 sq.ft floor plates", "Ground-floor retail & F&B", "1,200 car parks", "Metro station within 800 m"],
        amenities: amen("commercial"),
        specifications: [
          { label: "Floor-to-floor height", value: "4.2 m with raised floor provision" },
          { label: "Glazing", value: "High-performance double-glazed unitised façade" },
          { label: "HVAC", value: "Central VRF air-conditioning provision" },
          { label: "Lifts", value: "12 high-speed destination-controlled lifts" },
        ],
        mapEmbedUrl: mapFor("Hinjewadi Phase 1, Pune"),
      },
    },
    {
      cover: "villaPool",
      gallery: [["villaPool", "Villa with private pool"], ["villaWhite", "Poolside deck"], ["villaPatio", "Outdoor living"], ["villaGlass", "Garden elevation"], ["living3", "Living room"], ["stair", "Interior staircase"]],
      plans: [
        { file: "master", title: "Master plan", subtitle: "22 acres · 64 villas", svg: masterPlanSvg("Serenity Villas · Master plan", "22 acres · 64 villas", "villas", 24) },
        { file: "villa", title: "Villa ground floor", subtitle: "4 BHK · 3,800 sq.ft", svg: floorPlanSvg("Villa ground floor", "4 BHK · built-up 3,800 sq.ft", LAYOUTS["4bhk"]) },
      ],
      data: {
        ...base, title: "Serenity Villas", slug: "serenity-villas", status: "upcoming", featured: true, order: 4,
        tagline: "Private pool villas in the hills", type: "Villas", location: "Pawna Lake Road", city: "Lonavala",
        price: "₹4.80 Cr onwards", configurations: "4 BHK villas", area: "3,800 – 4,600 sq.ft", possession: "Launching 2027",
        landArea: "22 acres", units: "64 villas",
        overview: "Set on 22 acres of hillside overlooking Pawna Lake, Serenity Villas is a collection of 64 private pool villas designed as weekend homes and permanent retreats.\n\nEach villa sits on its own landscaped plot with a private pool, sundeck and garden, and the community includes a club and spa, a farm-to-table restaurant and cycling trails through the hills.",
        highlights: ["Private pool with every villa", "Lake & valley views", "Fully managed rental programme", "90 minutes from Mumbai and Pune", "Low-density: 3 villas per acre"],
        amenities: amen("villa"), specifications: [], mapEmbedUrl: mapFor("Pawna Lake, Lonavala"),
      },
    },
    {
      cover: "towerBalcony",
      gallery: [["towerBalcony", "Elevation"], ["towerModern", "Tower view"], ["living4", "Living room"], ["kitchen", "Kitchen"], ["bedroom2", "Bedroom"], ["pool", "Pool deck"]],
      plans: [
        { file: "master", title: "Master plan", subtitle: "8 acres · 5 towers", svg: masterPlanSvg("Arcvale Riverfront · Master plan", "8 acres · 5 towers", "towers", 5) },
        { file: "2bhk", title: "2 BHK", subtitle: "Carpet 780 sq.ft", svg: floorPlanSvg("2 BHK Residence", "Carpet area 780 sq.ft", LAYOUTS["2bhk"]) },
        { file: "3bhk", title: "3 BHK", subtitle: "Carpet 1,180 sq.ft", svg: floorPlanSvg("3 BHK Residence", "Carpet area 1,180 sq.ft", LAYOUTS["3bhk"]) },
      ],
      data: {
        ...base, title: "Arcvale Riverfront", slug: "arcvale-riverfront", status: "upcoming", order: 5,
        tagline: "Riverside living in Kharadi", type: "Residential", location: "Kharadi", city: "Pune",
        price: "₹98 L onwards", configurations: "2 & 3 BHK", area: "780 – 1,180 sq.ft", possession: "Launching 2027",
        landArea: "8 acres", units: "760 homes", towers: "5 towers, G+30",
        overview: "Arcvale Riverfront is planned along a 400-metre stretch of the Mula-Mutha river in Kharadi, close to EON IT Park and the World Trade Center.\n\nA riverside promenade, open-air amphitheatre and two clubhouses make this an all-in-one community for young families and professionals.",
        highlights: ["400 m riverside promenade", "Two clubhouses", "Walk to EON IT Park", "Early-bird launch pricing"],
        amenities: amen("residential", 12), mapEmbedUrl: mapFor("Kharadi, Pune"),
      },
    },
    {
      cover: "skyscrapers",
      gallery: [["skyscrapers", "Tower elevation"], ["skyline", "City views"], ["living2", "Living room"], ["bedroom1", "Master bedroom"], ["bath", "Bathroom"], ["gym", "Sky gym"]],
      plans: [
        { file: "master", title: "Site plan", subtitle: "2.4 acres · 1 tower", svg: masterPlanSvg("Horizon Heights · Site plan", "2.4 acres · 1 tower", "towers", 1) },
        { file: "3bhk", title: "3 BHK", subtitle: "Carpet 1,240 sq.ft", svg: floorPlanSvg("3 BHK Sky Residence", "Carpet area 1,240 sq.ft", LAYOUTS["3bhk"]) },
      ],
      data: {
        ...base, title: "Horizon Heights", slug: "horizon-heights", status: "upcoming", featured: true, order: 6,
        tagline: "Sky residences in Thane", type: "Residential", location: "Thane West", city: "Mumbai",
        price: "₹2.10 Cr onwards", configurations: "3 BHK", area: "1,240 – 1,480 sq.ft", possession: "Launching 2027",
        landArea: "2.4 acres", units: "180 homes", towers: "1 tower, G+45",
        overview: "A 45-storey landmark tower in Thane West with views across Yeoor Hills and the Mumbai skyline. Horizon Heights offers just four 3 BHK sky residences per floor, each with a private deck.\n\nA sky lounge on the 44th floor, a rooftop observatory and a double-height arrival lobby make this one of Thane's most distinctive addresses.",
        highlights: ["45-storey landmark tower", "Sky lounge on level 44", "Views of Yeoor Hills", "Near Eastern Express Highway"],
        amenities: amen("residential", 10), mapEmbedUrl: mapFor("Thane West, Mumbai"),
      },
    },
    {
      cover: "towerBrick",
      gallery: [["towerBrick", "Completed towers"], ["aerial", "Aerial view"], ["pool", "Pool & gardens"], ["living6", "Sample home"], ["kitchen", "Kitchen"]],
      plans: [
        { file: "master", title: "Master plan", subtitle: "10 acres · 6 towers", svg: masterPlanSvg("Greenfield Enclave · Master plan", "10 acres · 6 towers", "towers", 6) },
        { file: "2bhk", title: "2 BHK", subtitle: "Carpet 820 sq.ft", svg: floorPlanSvg("2 BHK Residence", "Carpet area 820 sq.ft", LAYOUTS["2bhk"]) },
      ],
      data: {
        ...base, title: "Greenfield Enclave", slug: "greenfield-enclave", status: "completed", featured: true, order: 7,
        tagline: "A thriving community of 520 families", type: "Residential", location: "Wakad", city: "Pune",
        price: "Sold out", configurations: "2 & 3 BHK", area: "820 – 1,240 sq.ft", possession: "Delivered 2022",
        landArea: "10 acres", units: "520 homes", towers: "6 towers, G+22", rera: "DEMO-RERA-PN-0042",
        overview: "Greenfield Enclave was handed over in 2022, three months ahead of schedule. Today it is home to 520 families, with mature gardens, a busy clubhouse and one of Wakad's most active resident communities.",
        highlights: ["Handed over 3 months early", "Platinum-rated green building", "10-acre landscaped estate", "Resident-run community events"],
        amenities: amen("residential", 12), mapEmbedUrl: mapFor("Wakad, Pune"),
      },
    },
    {
      cover: "townhouses",
      gallery: [["townhouses", "Row houses"], ["houseLawn", "Garden villa"], ["houseBrick", "Villa elevation"], ["houseSuburb", "Streetscape"], ["living7", "Family lounge"]],
      plans: [
        { file: "master", title: "Master plan", subtitle: "15 acres · 120 homes", svg: masterPlanSvg("Arcvale Crest · Master plan", "15 acres · 120 row houses", "villas", 24) },
        { file: "villa", title: "Row house", subtitle: "4 BHK · 2,600 sq.ft", svg: floorPlanSvg("Row house ground floor", "4 BHK · built-up 2,600 sq.ft", LAYOUTS["4bhk"]) },
      ],
      data: {
        ...base, title: "Arcvale Crest", slug: "arcvale-crest", status: "completed", order: 8,
        tagline: "Row houses and villas off Sarjapur Road", type: "Villas", location: "Sarjapur Road", city: "Bengaluru",
        price: "Sold out", configurations: "3 & 4 BHK row houses", area: "2,100 – 2,600 sq.ft", possession: "Delivered 2019",
        landArea: "15 acres", units: "120 homes", rera: "DEMO-RERA-KA-0019",
        overview: "Arcvale Crest is a gated community of 120 row houses and villas off Sarjapur Road, with tree-lined streets, private gardens and a 20,000 sq.ft clubhouse. Delivered in 2019, it remains one of the most sought-after resale addresses in the area.",
        highlights: ["Private gardens and terraces", "Tree-lined internal streets", "20,000 sq.ft clubhouse", "Close to leading international schools"],
        amenities: amen("villa", 8), mapEmbedUrl: mapFor("Sarjapur Road, Bengaluru"),
      },
    },
    {
      cover: "towerModern",
      gallery: [["towerModern", "Building exterior"], ["facade", "Façade"], ["living7", "Living room"], ["living5", "Sample flat"]],
      plans: [{ file: "2bhk", title: "2 BHK", subtitle: "Carpet 760 sq.ft", svg: floorPlanSvg("2 BHK Residence", "Carpet area 760 sq.ft", LAYOUTS["2bhk"]) }],
      data: {
        ...base, title: "Oakwood Residency", slug: "oakwood-residency", status: "completed", order: 9,
        tagline: "Boutique apartments in Aundh", type: "Residential", location: "Aundh", city: "Pune",
        price: "Sold out", configurations: "2 BHK", area: "760 – 900 sq.ft", possession: "Delivered 2016",
        landArea: "1.2 acres", units: "96 homes",
        overview: "A boutique building of 96 apartments in leafy Aundh, Oakwood Residency was completed in 2016 and set the template for the quality and transparency Arcvale is known for today.",
        highlights: ["Boutique community of 96 homes", "Walking distance to Aundh market", "Rooftop garden"],
        amenities: amen("residential", 8), mapEmbedUrl: mapFor("Aundh, Pune"),
      },
    },
  ];
}

// ---------- run ----------
async function main() {
  for (const k of ["MONGODB_URI", "AWS_S3_BUCKET", "AWS_REGION", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"]) {
    if (!process.env[k]) throw new Error(`${k} is not set (run with --env-file=.env.local)`);
  }
  console.log(`Seeding${RESET ? " (reset)" : ""}…`);
  await uploadPhotos();
  await connectDB();

  const pages = { settings: SETTINGS, ...content() };
  for (const [key, data] of Object.entries(pages)) {
    const exists = await ContentModel.exists({ key });
    if (exists && !RESET) { console.log(`  content "${key}" exists, kept`); continue; }
    await ContentModel.updateOne({ key }, { $set: { data } }, { upsert: true });
    console.log(`  content "${key}" ${exists ? "reset" : "created"}`);
  }

  for (const p of projects()) {
    const exists = await ProjectModel.exists({ slug: p.data.slug });
    const extra = EXTRA[p.data.slug] ?? { unitTypes: [], nearby: [] };
    if (exists && !RESET) {
      // Only fill fields added after the first seed, and only if still empty.
      for (const [field, value] of Object.entries(extra)) {
        await ProjectModel.updateOne({ slug: p.data.slug, [`${field}.0`]: { $exists: false } }, { $set: { [field]: value } });
      }
      console.log(`  project "${p.data.slug}" exists, kept (filled any empty new fields)`);
      continue;
    }
    const plans = await Promise.all(p.plans.map(async (pl) => ({ title: pl.title, subtitle: pl.subtitle, image: await plan(p.data.slug, pl.file, pl.svg) })));
    const brochureUrl = await brochure(p, SETTINGS);
    const doc = {
      ...p.data,
      ...extra,
      coverImage: I(p.cover),
      gallery: gallery(...p.gallery),
      plans,
      brochure: { url: brochureUrl, fileName: `${p.data.title} - Brochure.pdf` },
    };
    await ProjectModel.updateOne({ slug: p.data.slug }, { $set: doc }, { upsert: true });
    console.log(`  project "${p.data.slug}" ${exists ? "reset" : "created"}`);
  }
  console.log("Done.");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
