import { renderIconToHtml } from "./iconRegistry";

export interface Block {
  id: string;
  type: string;
  title: string;
  text?: string;
  caption?: string;
  buttonText?: string;
  buttonUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaPosition?: "left" | "center" | "right";
  mediaShape?: "rectangle" | "square";
  align?: "left" | "center" | "right";
  background: string;
  color: string;
  padding: number;
  fontSize: number;

  // 1. Data Table Properties
  tableHeaders?: string[];
  tableRows?: string[][];
  tableStyle?: "clean" | "striped" | "bordered";

  // 2. Accordion / FAQ Properties
  accordionItems?: { title: string; content: string }[];

  // 3. Form Properties
  formFields?: {
    id: string;
    label: string;
    type: "text" | "email" | "tel" | "textarea" | "select";
    placeholder: string;
    required: boolean;
  }[];
  formSubmitText?: string;
  formSuccessMessage?: string;

  // 4. Icons Grid Properties
  iconItems?: { icon: string; title: string; desc: string }[];
  iconColumns?: 2 | 3 | 4;

  // 5. Gradient Background: From, Via, To
  useGradient?: boolean;
  gradientFrom?: string;
  gradientVia?: string;
  gradientTo?: string;
  gradientDirection?: "to-r" | "to-br" | "to-b" | "to-tr" | "to-bl";

  // 6. Hero Background Media (Image / Video)
  heroBgType?: "color" | "image" | "video";
  heroBgImageUrl?: string;
  heroBgVideoUrl?: string;
  heroBgOverlayOpacity?: number; // 0 to 100
  heroBgBlur?: boolean;

  // 7. Hero Inline Supporting Media
  heroMediaType?: "none" | "image" | "video";
  heroMediaPosition?: "right" | "bottom" | "left";
  heroMediaShape?: "rectangle" | "square";

  // 8. Footer Block Properties
  footerCopyright?: string;
  footerColumns?: { title: string; links: { label: string; url: string }[] }[];
  footerSocials?: { platform: string; url: string; icon: string }[];
  footerShowLogo?: boolean;
  footerLogoType?: "icon" | "image";
  footerLogoUrl?: string;
  footerLogoIcon?: string;

  // 9. Navbar Block Properties
  navbarShowLogo?: boolean;
  navbarLogoType?: "icon" | "image";
  navbarLogoUrl?: string;
  navbarLogoIcon?: string;
  navbarLinks?: NavItem[];
  navbarShowCta?: boolean;
  navbarSticky?: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  url: string;
}

export function createDefaultNavbar(siteTitle = "Studio Apex", pages?: WebsitePage[]): Block {
  const defaultLinks: NavItem[] =
    pages && pages.length > 0
      ? pages.map((p) => ({
          id: `nav-${p.slug}`,
          label: p.title,
          url: `/site/${p.slug}`,
        }))
      : [
          { id: "nav-1", label: "Home", url: "/site/home" },
          { id: "nav-2", label: "About", url: "/site/about" },
          { id: "nav-3", label: "Services", url: "/site/services" },
          { id: "nav-4", label: "Contact", url: "/site/contact" },
        ];

  return {
    id: `navbar-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    type: "Navbar",
    title: siteTitle,
    navbarShowLogo: true,
    navbarLogoType: "icon",
    navbarLogoIcon: "✦",
    navbarLinks: defaultLinks,
    navbarShowCta: true,
    buttonText: "Get in touch",
    buttonUrl: "/site/contact",
    navbarSticky: true,
    background: "#ffffff",
    color: "#0f172a",
    padding: 16,
    fontSize: 14,
    align: "left",
  };
}

export function createDefaultFooter(siteTitle = "Studio Apex"): Block {
  return {
    id: `footer-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    type: "Footer",
    title: siteTitle,
    text: "Crafting purposeful digital experiences, high-conversion interfaces, and responsive web products for visionary companies.",
    footerCopyright: `© ${new Date().getFullYear()} ${siteTitle}. All rights reserved.`,
    background: "#0c1222",
    color: "#ffffff",
    padding: 64,
    fontSize: 22,
    align: "left",
    footerShowLogo: true,
    footerLogoType: "icon",
    footerLogoIcon: "✦",
    footerColumns: [
      {
        title: "Navigation",
        links: [
          { label: "Home", url: "/site/home" },
          { label: "About", url: "/site/about" },
          { label: "Services", url: "/site/services" },
          { label: "Contact", url: "/site/contact" },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "About Us", url: "/site/about" },
          { label: "Services", url: "/site/services" },
          { label: "Contact", url: "/site/contact" },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Privacy Policy", url: "#" },
          { label: "Terms of Service", url: "#" },
        ],
      },
    ],
    footerSocials: [
      { platform: "Twitter / X", url: "https://twitter.com", icon: "FaXTwitter" },
      { platform: "LinkedIn", url: "https://linkedin.com", icon: "FaLinkedin" },
      { platform: "GitHub", url: "https://github.com", icon: "FaGithub" },
      { platform: "Instagram", url: "https://instagram.com", icon: "FaInstagram" },
    ],
  };
}

export function getBlockBackgroundStyle(block: Block): string {
  if (block.useGradient) {
    const dirMap: Record<string, string> = {
      "to-r": "90deg",
      "to-br": "135deg",
      "to-b": "180deg",
      "to-tr": "45deg",
      "to-bl": "225deg",
    };
    const angle = dirMap[block.gradientDirection || "to-br"] || "135deg";
    const from = block.gradientFrom || block.background || "#0c1222";
    const to = block.gradientTo || "#1e1b4b";
    if (block.gradientVia && block.gradientVia.trim() !== "") {
      return `linear-gradient(${angle}, ${from}, ${block.gradientVia.trim()}, ${to})`;
    }
    return `linear-gradient(${angle}, ${from}, ${to})`;
  }
  return block.background || "#0c1222";
}

export interface WebsitePage {
  id: string;
  title: string;
  slug: string;
  status: "published" | "draft";
  updatedAt: string;
  sections: Block[];
}

export interface WebsiteSettings {
  title: string;
  tagline: string;
  description: string;
  subdomain: string;
  isLive: boolean;
  lastPublished: string;
}

export const defaultSettings: WebsiteSettings = {
  title: "Studio Apex",
  tagline: "Design, Strategy & Digital Innovation",
  description: "An independent creative studio crafting distinct digital experiences and web products.",
  subdomain: "studio-apex",
  isLive: true,
  lastPublished: "Just now",
};

export const defaultPages: WebsitePage[] = [
  {
    id: "page-home",
    title: "Home",
    slug: "home",
    status: "published",
    updatedAt: "Just now",
    sections: [
      createDefaultNavbar("Studio Apex"),
      {
        id: "hero-1",
        type: "Hero",
        title: "We craft websites that leave an impression.",
        text: "Combining thoughtful strategy, refined typography, and modern digital engineering to build world-class web experiences.",
        buttonText: "Explore our work",
        buttonUrl: "/site/services",
        background: "#0c1222",
        color: "#ffffff",
        padding: 92,
        fontSize: 48,
        align: "center",
      },
      {
        id: "image-1",
        type: "Image",
        title: "Visual Design Showcase",
        text: "High-resolution media showcase",
        imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
        background: "#ffffff",
        color: "#0f172a",
        padding: 64,
        fontSize: 28,
        align: "center",
      },
      {
        id: "features-1",
        type: "Features",
        title: "Core Capabilities",
        text: "End-to-end design and execution for forward-thinking brands.",
        background: "#f8fafc",
        color: "#0f172a",
        padding: 72,
        fontSize: 32,
        align: "center",
      },
      {
        id: "video-1",
        type: "Video",
        title: "Showreel & Process",
        text: "Watch our creative process unfold in real time.",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        background: "#0c1222",
        color: "#ffffff",
        padding: 72,
        fontSize: 32,
        align: "center",
      },
      {
        id: "button-1",
        type: "Button",
        title: "Ready to launch something exceptional?",
        text: "Let's discuss your next project and build something that matters.",
        buttonText: "Get in touch with us",
        buttonUrl: "/site/contact",
        background: "#4f46e5",
        color: "#ffffff",
        padding: 72,
        fontSize: 36,
        align: "center",
      },
      {
        id: "footer-home",
        type: "Footer",
        title: "Studio Apex",
        text: "Crafting purposeful digital experiences, high-conversion interfaces, and responsive web products for visionary companies.",
        footerCopyright: `© ${new Date().getFullYear()} Studio Apex. All rights reserved.`,
        background: "#0c1222",
        color: "#ffffff",
        padding: 64,
        fontSize: 22,
        align: "left",
        footerColumns: [
          {
            title: "Navigation",
            links: [
              { label: "Home", url: "/site/home" },
              { label: "About", url: "/site/about" },
              { label: "Services", url: "/site/services" },
              { label: "Contact", url: "/site/contact" },
            ],
          },
          {
            title: "Company",
            links: [
              { label: "About Us", url: "/site/about" },
              { label: "Services", url: "/site/services" },
              { label: "Contact", url: "/site/contact" },
            ],
          },
          {
            title: "Legal",
            links: [
              { label: "Privacy Policy", url: "#" },
              { label: "Terms of Service", url: "#" },
            ],
          },
        ],
        footerSocials: [
          { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
          { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
          { platform: "GitHub", url: "https://github.com", icon: "gh" },
          { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
        ],
      },
    ],
  },
  {
    id: "page-about",
    title: "About Us",
    slug: "about",
    status: "published",
    updatedAt: "Today",
    sections: [
      {
        id: "about-hero",
        type: "Hero",
        title: "About Studio Apex",
        text: "Founded on the belief that purposeful design drives meaningful connection.",
        buttonText: "Our Capabilities",
        buttonUrl: "/site/services",
        background: "#0c1222",
        color: "#ffffff",
        padding: 84,
        fontSize: 44,
        align: "center",
      },
      {
        id: "about-image",
        type: "Image",
        title: "Our Creative Studio",
        text: "Where ideas take physical and digital form. Thoughtful design crafted with timeless aesthetics and precision.",
        imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
        mediaPosition: "left",
        align: "left",
        buttonText: "Our Capabilities",
        buttonUrl: "/site/services",
        background: "#ffffff",
        color: "#0f172a",
        padding: 72,
        fontSize: 36,
      },
      {
        id: "about-text",
        type: "Text",
        title: "Our Philosophy",
        text: "We reject superficial trends in favor of timeless aesthetics, intuitive interfaces, and rock-solid performance that scales with your growth.",
        background: "#f8fafc",
        color: "#0f172a",
        padding: 64,
        fontSize: 30,
        align: "center",
      },
      {
        id: "footer-about",
        type: "Footer",
        title: "Studio Apex",
        text: "Crafting purposeful digital experiences, high-conversion interfaces, and responsive web products for visionary companies.",
        footerCopyright: `© ${new Date().getFullYear()} Studio Apex. All rights reserved.`,
        background: "#0c1222",
        color: "#ffffff",
        padding: 64,
        fontSize: 22,
        align: "left",
        footerColumns: [
          {
            title: "Navigation",
            links: [
              { label: "Home", url: "/site/home" },
              { label: "About", url: "/site/about" },
              { label: "Services", url: "/site/services" },
              { label: "Contact", url: "/site/contact" },
            ],
          },
          {
            title: "Company",
            links: [
              { label: "About Us", url: "/site/about" },
              { label: "Services", url: "/site/services" },
              { label: "Contact", url: "/site/contact" },
            ],
          },
          {
            title: "Legal",
            links: [
              { label: "Privacy Policy", url: "#" },
              { label: "Terms of Service", url: "#" },
            ],
          },
        ],
        footerSocials: [
          { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
          { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
          { platform: "GitHub", url: "https://github.com", icon: "gh" },
          { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
        ],
      },
    ],
  },
  {
    id: "page-services",
    title: "Services",
    slug: "services",
    status: "published",
    updatedAt: "Yesterday",
    sections: [
      createDefaultNavbar("Studio Apex"),
      {
        id: "services-hero",
        type: "Hero",
        title: "What We Do",
        text: "Comprehensive creative, technical, and strategic services designed to elevate your brand.",
        buttonText: "Start a project",
        buttonUrl: "/site/contact",
        background: "#0c1222",
        color: "#ffffff",
        padding: 84,
        fontSize: 44,
        align: "center",
      },
      {
        id: "services-cols",
        type: "Columns",
        title: "Tailored Solutions",
        text: "From initial concept architecture to final responsive deployment.",
        background: "#ffffff",
        color: "#0f172a",
        padding: 64,
        fontSize: 32,
        align: "center",
      },
      {
        id: "footer-services",
        type: "Footer",
        title: "Studio Apex",
        text: "Crafting purposeful digital experiences, high-conversion interfaces, and responsive web products for visionary companies.",
        footerCopyright: `© ${new Date().getFullYear()} Studio Apex. All rights reserved.`,
        background: "#0c1222",
        color: "#ffffff",
        padding: 64,
        fontSize: 22,
        align: "left",
        footerColumns: [
          {
            title: "Navigation",
            links: [
              { label: "Home", url: "/site/home" },
              { label: "About", url: "/site/about" },
              { label: "Services", url: "/site/services" },
              { label: "Contact", url: "/site/contact" },
            ],
          },
          {
            title: "Company",
            links: [
              { label: "About Us", url: "/site/about" },
              { label: "Services", url: "/site/services" },
              { label: "Contact", url: "/site/contact" },
            ],
          },
          {
            title: "Legal",
            links: [
              { label: "Privacy Policy", url: "#" },
              { label: "Terms of Service", url: "#" },
            ],
          },
        ],
        footerSocials: [
          { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
          { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
          { platform: "GitHub", url: "https://github.com", icon: "gh" },
          { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
        ],
      },
    ],
  },
  {
    id: "page-contact",
    title: "Contact",
    slug: "contact",
    status: "published",
    updatedAt: "Oct 30",
    sections: [
      {
        id: "contact-hero",
        type: "Hero",
        title: "Let's Start a Conversation",
        text: "We are currently accepting new client partnerships for this upcoming quarter.",
        buttonText: "Email: hello@studioapex.com",
        buttonUrl: "mailto:hello@studioapex.com",
        background: "#0c1222",
        color: "#ffffff",
        padding: 88,
        fontSize: 44,
        align: "center",
      },
      {
        id: "contact-features",
        type: "Features",
        title: "Studio Locations",
        text: "New York · London · Remote Worldwide",
        background: "#f8fafc",
        color: "#0f172a",
        padding: 64,
        fontSize: 28,
        align: "center",
      },
      {
        id: "footer-contact",
        type: "Footer",
        title: "Studio Apex",
        text: "Crafting purposeful digital experiences, high-conversion interfaces, and responsive web products for visionary companies.",
        footerCopyright: `© ${new Date().getFullYear()} Studio Apex. All rights reserved.`,
        background: "#0c1222",
        color: "#ffffff",
        padding: 64,
        fontSize: 22,
        align: "left",
        footerColumns: [
          {
            title: "Navigation",
            links: [
              { label: "Home", url: "/site/home" },
              { label: "About", url: "/site/about" },
              { label: "Services", url: "/site/services" },
              { label: "Contact", url: "/site/contact" },
            ],
          },
          {
            title: "Company",
            links: [
              { label: "About Us", url: "/site/about" },
              { label: "Services", url: "/site/services" },
              { label: "Contact", url: "/site/contact" },
            ],
          },
          {
            title: "Legal",
            links: [
              { label: "Privacy Policy", url: "#" },
              { label: "Terms of Service", url: "#" },
            ],
          },
        ],
        footerSocials: [
          { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
          { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
          { platform: "GitHub", url: "https://github.com", icon: "gh" },
          { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
        ],
      },
    ],
  },
];

export const stockImages = [
  { label: "Modern Workstation", url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80" },
  { label: "Minimalist Studio", url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80" },
  { label: "Creative Team", url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80" },
  { label: "Architecture & Light", url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80" },
  { label: "Abstract Geometry", url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80" },
];

export const stockVideos = [
  { label: "YouTube Demo Video", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
  { label: "Nature & Motion", url: "https://www.youtube.com/embed/L_LUpnjgPso" },
  { label: "Product Showcase", url: "https://www.youtube.com/embed/kJQP7kiw5Fk" },
];

export const stockHeroBgImages = [
  { label: "Modern Dark Workspace", url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1920&q=80" },
  { label: "Futuristic Studio", url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80" },
  { label: "Architectural Lines", url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80" },
  { label: "Atmospheric Mountains", url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=80" },
  { label: "Cosmic Deep Space", url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80" },
];

export const stockHeroBgVideos = [
  { label: "Digital Technology Loop (MP4)", url: "https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-screens-4192-large.mp4" },
  { label: "Sunset Landscape Aerial (MP4)", url: "https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-sky-in-a-sunset-26070-large.mp4" },
  { label: "Space Particles & Stars (MP4)", url: "https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4" },
  { label: "YouTube Demo Background", url: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1&controls=0&loop=1" },
];

// Helper functions for reading & writing to localStorage and API
export function getStoredSettings(): WebsiteSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = localStorage.getItem("sitecraft_single_website_settings");
    if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {}
  return defaultSettings;
}

export function saveStoredSettings(settings: WebsiteSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem("sitecraft_single_website_settings", JSON.stringify(settings));
}

export function getStoredPages(): WebsitePage[] {
  if (typeof window === "undefined") return defaultPages;
  try {
    const raw = localStorage.getItem("sitecraft_single_website_pages");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p) => ({
          ...p,
          sections: Array.isArray(p.sections) ? p.sections : [],
        }));
      }
    }
  } catch {}
  return defaultPages;
}

export function saveStoredPages(pages: WebsitePage[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("sitecraft_single_website_pages", JSON.stringify(pages));
}

export function generatePageHtml(settings: WebsiteSettings, page: WebsitePage, allPages: WebsitePage[]): string {
  const safe = (s?: string) =>
    (s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

  const customNavbar = (page?.sections || []).find((b) => b.type === "Navbar");
  let brandTitle = safe(settings.title);
  let logoHtml = `<span style="display:inline-grid;place-items:center;width:32px;height:32px;background:#4f46e5;color:white;border-radius:8px;font-size:14px;font-weight:bold;flex-shrink:0">✦</span>`;
  let navLinks = "";
  let mobileNavLinks = "";
  let ctaHtml = "";
  let mobileCtaHtml = "";
  let headerBg = "white";
  let headerColor = "#0f172a";
  let headerSticky = true;

  if (customNavbar) {
    brandTitle = safe(customNavbar.title || settings.title);
    headerBg = customNavbar.background || "white";
    headerColor = customNavbar.color || "#0f172a";
    headerSticky = customNavbar.navbarSticky !== false;

    if (customNavbar.navbarShowLogo !== false) {
      if (customNavbar.navbarLogoType === "image" && customNavbar.navbarLogoUrl) {
        logoHtml = `<img src="${safe(customNavbar.navbarLogoUrl)}" alt="Logo" style="height:32px;width:32px;object-fit:contain;border-radius:8px;display:block" />`;
      } else {
        logoHtml = `<span style="display:inline-grid;place-items:center;width:32px;height:32px;background:#4f46e5;color:white;border-radius:8px;font-size:14px;font-weight:bold;flex-shrink:0">${renderIconToHtml(customNavbar.navbarLogoIcon || "✦")}</span>`;
      }
    } else {
      logoHtml = "";
    }

    const linksList = (customNavbar.navbarLinks && customNavbar.navbarLinks.length > 0)
      ? customNavbar.navbarLinks
      : (allPages || []).map((p) => ({ id: p.slug, label: p.title, url: `/site/${p.slug}` }));

    navLinks = linksList
      .map(
        (l) =>
          `<a href="${safe(l.url || "#")}" target="_top" style="color:inherit;text-decoration:none;font-weight:600;font-size:14px;padding:6px 12px;border-radius:8px;opacity:0.85;transition:all 0.15s">${safe(l.label)}</a>`
      )
      .join("");

    mobileNavLinks = linksList
      .map(
        (l) =>
          `<a href="${safe(l.url || "#")}" target="_top" class="mobile-nav-link"><span>${safe(l.label)}</span><span style="font-size:12px;opacity:0.6;font-family:monospace">${safe(l.url || "")}</span></a>`
      )
      .join("");

    if (customNavbar.navbarShowCta !== false && customNavbar.buttonText) {
      ctaHtml = `<a href="${safe(customNavbar.buttonUrl || "#")}" target="_top" style="display:inline-flex;align-items:center;background:#4f46e5;color:white;padding:8px 18px;border-radius:10px;text-decoration:none;font-weight:700;font-size:13px;box-shadow:0 2px 8px rgba(79,70,229,0.25);margin-left:12px">${safe(customNavbar.buttonText)}</a>`;
      mobileCtaHtml = `<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(0,0,0,0.08)"><a href="${safe(customNavbar.buttonUrl || "#")}" target="_top" style="display:block;text-align:center;background:#4f46e5;color:white;padding:12px;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px">${safe(customNavbar.buttonText)}</a></div>`;
    }
  } else {
    navLinks = (allPages || [])
      .map(
        (p) =>
          `<a href="/site/${p.slug}" target="_top" style="color:${p.slug === page?.slug ? "#4f46e5" : "#64748b"};text-decoration:none;font-weight:${p.slug === page?.slug ? "700" : "500"};font-size:14px;padding:6px 12px;border-radius:8px;background:${p.slug === page?.slug ? "#eef2ff" : "transparent"}">${safe(p.title)}</a>`
      )
      .join("");

    mobileNavLinks = (allPages || [])
      .map(
        (p) =>
          `<a href="/site/${p.slug}" target="_top" class="mobile-nav-link ${p.slug === page?.slug ? "active" : ""}"><span>${safe(p.title)}</span><span style="font-size:12px;opacity:0.6;font-family:monospace">/${safe(p.slug)}</span></a>`
      )
      .join("");
  }

  const sectionsHtml = (page?.sections || [])
    .filter((b) => b.type !== "Navbar")
    .map((b) => {
      const isLeft = b.align === "left";
      const isRight = b.align === "right";
      const textAlign = isLeft ? "left" : isRight ? "right" : "center";
      const wrapMargin = isLeft
        ? "margin-right:auto;margin-left:0;"
        : isRight
        ? "margin-left:auto;margin-right:0;"
        : "margin:0 auto;";
      const btnAlign = isLeft ? "text-align:left;" : isRight ? "text-align:right;" : "text-align:center;";
      const btnHtml = b.buttonText
        ? `<div style="margin-top:24px"><a href="${safe(b.buttonUrl || "#")}" target="_top" style="display:inline-block;background:#4f46e5;color:white;padding:12px 28px;border-radius:12px;text-decoration:none;font-weight:700;font-size:14px;box-shadow:0 4px 14px rgba(79,70,229,0.35);transition:all 0.2s">${safe(b.buttonText)}</a></div>`
        : "";

      if (b.type === "Image" && b.imageUrl) {
        const pos = b.mediaPosition || "center";
        const isSquare = b.mediaShape === "square";
        const textContent = `<div style="text-align:${pos === "center" ? "center" : textAlign}"><h2 style="font-size:${b.fontSize}px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2>${b.text ? `<p style="margin-top:14px;opacity:0.85;font-size:16px;line-height:1.6">${safe(b.text)}</p>` : ""}${btnHtml}</div>`;
        const captionHtml = b.caption ? `<p style="margin-top:10px;font-size:13px;opacity:0.75;font-style:italic;text-align:center">${safe(b.caption)}</p>` : "";
        
        const imgWrapStyle = isSquare
          ? "aspect-ratio:1/1;max-width:500px;margin:0 auto;overflow:hidden;border-radius:24px;box-shadow:0 12px 32px rgba(0,0,0,0.12);"
          : "aspect-ratio:16/9;max-width:860px;margin:0 auto;overflow:hidden;border-radius:24px;box-shadow:0 12px 32px rgba(0,0,0,0.12);";

        const mediaContent = `<div style="width:100%"><div style="${imgWrapStyle}"><img src="${safe(b.imageUrl)}" alt="${safe(b.title)}" style="width:100%;height:100%;object-fit:cover;display:block"/></div>${captionHtml}</div>`;

        if (pos === "left") {
          return `<section style="background:${b.background};color:${b.color};padding:${b.padding}px 24px"><div style="max-width:1120px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:48px;align-items:center"><div style="width:100%">${mediaContent}</div><div style="width:100%">${textContent}</div></div></section>`;
        } else if (pos === "right") {
          return `<section style="background:${b.background};color:${b.color};padding:${b.padding}px 24px"><div style="max-width:1120px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:48px;align-items:center"><div style="width:100%">${textContent}</div><div style="width:100%">${mediaContent}</div></div></section>`;
        } else {
          // Center: Title ABOVE image, and Description BELOW image
          const titleHtml = `<div style="width:100%;max-width:860px;margin:0 auto 24px;text-align:center"><h2 style="font-size:${b.fontSize}px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2></div>`;
          const descHtml = (b.text || b.buttonText)
            ? `<div style="width:100%;max-width:760px;margin:24px auto 0;text-align:center">${b.text ? `<p style="opacity:0.85;font-size:16px;line-height:1.6">${safe(b.text)}</p>` : ""}${btnHtml}</div>`
            : "";
          return `<section style="background:${b.background};color:${b.color};padding:${b.padding}px 24px;text-align:center"><div style="max-width:960px;margin:0 auto;display:flex;flex-direction:column;align-items:center">${titleHtml}<div style="width:100%">${mediaContent}</div>${descHtml}</div></section>`;
        }
      }

      if (b.type === "Video" && b.videoUrl) {
        const pos = b.mediaPosition || "center";
        const isSquare = b.mediaShape === "square";
        const textContent = `<div style="text-align:${pos === "center" ? "center" : textAlign}"><h2 style="font-size:${b.fontSize}px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2>${b.text ? `<p style="margin-top:14px;opacity:0.85;font-size:16px;line-height:1.6">${safe(b.text)}</p>` : ""}${btnHtml}</div>`;
        const captionHtml = b.caption ? `<p style="margin-top:10px;font-size:13px;opacity:0.75;font-style:italic;text-align:center">${safe(b.caption)}</p>` : "";
        
        const vidWrapStyle = isSquare
          ? "aspect-ratio:1/1;max-width:500px;margin:0 auto;overflow:hidden;border-radius:24px;box-shadow:0 12px 32px rgba(0,0,0,0.18);"
          : "aspect-ratio:16/9;max-width:860px;margin:0 auto;overflow:hidden;border-radius:24px;box-shadow:0 12px 32px rgba(0,0,0,0.18);";

        const mediaContent = `<div style="width:100%"><div style="${vidWrapStyle}"><iframe src="${safe(b.videoUrl)}" style="width:100%;height:100%;border:0;display:block" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe></div>${captionHtml}</div>`;

        if (pos === "left") {
          return `<section style="background:${b.background};color:${b.color};padding:${b.padding}px 24px"><div style="max-width:1120px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:48px;align-items:center"><div style="width:100%">${mediaContent}</div><div style="width:100%">${textContent}</div></div></section>`;
        } else if (pos === "right") {
          return `<section style="background:${b.background};color:${b.color};padding:${b.padding}px 24px"><div style="max-width:1120px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:48px;align-items:center"><div style="width:100%">${textContent}</div><div style="width:100%">${mediaContent}</div></div></section>`;
        } else {
          // Center: Title ABOVE video, and Description BELOW video
          const titleHtml = `<div style="width:100%;max-width:860px;margin:0 auto 24px;text-align:center"><h2 style="font-size:${b.fontSize}px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2></div>`;
          const descHtml = (b.text || b.buttonText)
            ? `<div style="width:100%;max-width:760px;margin:24px auto 0;text-align:center">${b.text ? `<p style="opacity:0.85;font-size:16px;line-height:1.6">${safe(b.text)}</p>` : ""}${btnHtml}</div>`
            : "";
          return `<section style="background:${b.background};color:${b.color};padding:${b.padding}px 24px;text-align:center"><div style="max-width:960px;margin:0 auto;display:flex;flex-direction:column;align-items:center">${titleHtml}<div style="width:100%">${mediaContent}</div>${descHtml}</div></section>`;
        }
      }

      // Data Table Block HTML
      if (b.type === "Table" && b.tableRows) {
        const headersHtml =
          b.tableHeaders && b.tableHeaders.length > 0
            ? `<thead><tr style="background:${
                b.tableStyle === "striped" ? "#f1f5f9" : "#f8fafc"
              }">${b.tableHeaders
                .map(
                  (h) =>
                    `<th style="padding:16px 20px;text-align:left;font-weight:800;font-size:14px;border-bottom:2px solid #cbd5e1;color:#1e293b;letter-spacing:-0.01em">${safe(
                      h
                    )}</th>`
                )
                .join("")}</tr></thead>`
            : "";

        const rowsHtml = b.tableRows
          .map((row, rIdx) => {
            const bg =
              b.tableStyle === "striped" && rIdx % 2 === 1 ? "background:#f8fafc;" : "background:white;";
            const borderStyle =
              b.tableStyle === "bordered"
                ? "border:1px solid #e2e8f0;"
                : "border-bottom:1px solid #f1f5f9;";
            return `<tr style="${bg}">${row
              .map(
                (cell) =>
                  `<td style="padding:14px 20px;font-size:14px;color:#334155;${borderStyle}">${safe(
                    cell
                  )}</td>`
              )
              .join("")}</tr>`;
          })
          .join("");

        const tableContainer = `<div style="overflow-x:auto;margin-top:36px;border-radius:18px;box-shadow:0 8px 30px rgba(0,0,0,0.04);background:white;border:1px solid #e2e8f0"><table style="width:100%;border-collapse:collapse;color:#1e293b;text-align:left">${headersHtml}<tbody>${rowsHtml}</tbody></table></div>`;

        return `<section style="background:${b.background};color:${b.color};padding:${
          b.padding
        }px 24px;text-align:${b.align || "center"}"><div style="max-width:1120px;margin:0 auto"><h2 style="font-size:${
          b.fontSize
        }px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2>${
          b.text
            ? `<p style="margin-top:14px;opacity:0.85;font-size:16px;line-height:1.6;max-width:700px;margin-left:auto;margin-right:auto">${safe(
                b.text
              )}</p>`
            : ""
        }${tableContainer}</div></section>`;
      }

      // Accordion / FAQ Block HTML
      if (b.type === "Accordion" && b.accordionItems) {
        const itemsHtml = b.accordionItems
          .map(
            (item, i) => `
          <details style="margin-bottom:14px;border-radius:16px;background:white;border:1px solid #e2e8f0;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.02)" ${
            i === 0 ? "open" : ""
          }>
            <summary style="padding:20px 24px;font-weight:700;font-size:16px;cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;color:#0f172a;user-select:none">
              <span>${safe(item.title)}</span>
              <span style="font-size:16px;font-weight:bold;color:#4f46e5;margin-left:12px">▾</span>
            </summary>
            <div style="padding:0 24px 20px;font-size:14px;line-height:1.7;color:#475569;border-top:1px solid #f1f5f9">
              ${safe(item.content)}
            </div>
          </details>
        `
          )
          .join("");

        return `<section style="background:${b.background};color:${b.color};padding:${
          b.padding
        }px 24px;text-align:${b.align || "center"}"><div style="max-width:860px;margin:0 auto"><h2 style="font-size:${
          b.fontSize
        }px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2>${
          b.text
            ? `<p style="margin-top:14px;margin-bottom:36px;opacity:0.85;font-size:16px;line-height:1.6">${safe(
                b.text
              )}</p>`
            : "<div style='height:36px'></div>"
        }<div style="text-align:left">${itemsHtml}</div></div></section>`;
      }

      // Interactive Contact / Lead Form Block HTML
      if (b.type === "Form" && b.formFields) {
        const fieldsHtml = b.formFields
          .map((f) => {
            const inputEl =
              f.type === "textarea"
                ? `<textarea placeholder="${safe(
                    f.placeholder
                  )}" rows="4" style="width:100%;padding:12px 16px;border-radius:12px;border:1px solid #cbd5e1;font-size:14px;outline:none;background:#f8fafc;font-family:inherit" ${
                    f.required ? "required" : ""
                  }></textarea>`
                : `<input type="${safe(f.type)}" placeholder="${safe(
                    f.placeholder
                  )}" style="width:100%;padding:12px 16px;border-radius:12px;border:1px solid #cbd5e1;font-size:14px;outline:none;background:#f8fafc;font-family:inherit" ${
                    f.required ? "required" : ""
                  }/>`;
            return `<div style="margin-bottom:18px;text-align:left"><label style="display:block;margin-bottom:6px;font-size:13px;font-weight:700;color:#334155">${safe(
              f.label
            )}${f.required ? ' <span style="color:#ef4444">*</span>' : ""}</label>${inputEl}</div>`;
          })
          .join("");

        const formCard = `<div style="max-width:580px;margin:36px auto 0;background:white;padding:36px;border-radius:24px;box-shadow:0 12px 36px rgba(0,0,0,0.06);border:1px solid #e2e8f0"><form onsubmit="event.preventDefault(); alert('${safe(
          b.formSuccessMessage || "Thank you! Your submission has been received."
        )}'); this.reset();">${fieldsHtml}<button type="submit" style="width:100%;background:#4f46e5;color:white;padding:14px 24px;border:0;border-radius:12px;font-weight:700;font-size:15px;cursor:pointer;box-shadow:0 4px 14px rgba(79,70,229,0.3);margin-top:8px">${safe(
          b.formSubmitText || "Submit Form"
        )}</button></form></div>`;

        return `<section style="background:${b.background};color:${b.color};padding:${
          b.padding
        }px 24px;text-align:${b.align || "center"}"><div style="max-width:960px;margin:0 auto"><h2 style="font-size:${
          b.fontSize
        }px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2>${
          b.text
            ? `<p style="margin-top:14px;opacity:0.85;font-size:16px;line-height:1.6;max-width:600px;margin-left:auto;margin-right:auto">${safe(
                b.text
              )}</p>`
            : ""
        }${formCard}</div></section>`;
      }

      // Icons Feature Grid Block HTML
      if (b.type === "Icons" && b.iconItems) {
        const cardsHtml = b.iconItems
          .map(
            (item) => `
          <div style="background:white;padding:32px 24px;border-radius:20px;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(0,0,0,0.02);text-align:left">
            <div style="width:52px;height:52px;border-radius:16px;background:#eef2ff;display:grid;place-items:center;font-size:26px;color:#4f46e5;margin-bottom:18px">${
              renderIconToHtml(item.icon, { size: 26, color: "#4f46e5" })
            }</div>
            <h4 style="font-size:18px;font-weight:800;color:#0f172a;margin-bottom:8px">${safe(
              item.title
            )}</h4>
            <p style="font-size:14px;color:#64748b;line-height:1.6">${safe(item.desc)}</p>
          </div>
        `
          )
          .join("");

        const grid = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;margin-top:40px">${cardsHtml}</div>`;

        return `<section style="background:${b.background};color:${b.color};padding:${
          b.padding
        }px 24px;text-align:${b.align || "center"}"><div style="max-width:1120px;margin:0 auto"><h2 style="font-size:${
          b.fontSize
        }px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2>${
          b.text
            ? `<p style="margin-top:14px;opacity:0.85;font-size:16px;line-height:1.6;max-width:700px;margin-left:auto;margin-right:auto">${safe(
                b.text
              )}</p>`
            : ""
        }${grid}</div></section>`;
      }

      // Dedicated Hero Block Generator
      if (b.type === "Hero") {
        const bgStyle = getBlockBackgroundStyle(b);
        const hasBgMedia =
          (b.heroBgType === "image" && b.heroBgImageUrl) ||
          (b.heroBgType === "video" && b.heroBgVideoUrl);

        let bgMediaEl = "";
        if (b.heroBgType === "image" && b.heroBgImageUrl) {
          bgMediaEl = `<img src="${safe(
            b.heroBgImageUrl
          )}" alt="" style="position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:1"/>`;
        } else if (b.heroBgType === "video" && b.heroBgVideoUrl) {
          const isDirectVideo =
            b.heroBgVideoUrl.includes(".mp4") || b.heroBgVideoUrl.includes(".webm");
          if (isDirectVideo) {
            bgMediaEl = `<video autoplay loop muted playsinline style="position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:1"><source src="${safe(
              b.heroBgVideoUrl
            )}" type="video/mp4"/></video>`;
          } else {
            bgMediaEl = `<div style="position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:1"><iframe src="${safe(
              b.heroBgVideoUrl
            )}" style="width:100%;height:100%;border:0;object-fit:cover;transform:scale(1.25)" allow="autoplay;muted;loop"></iframe></div>`;
          }
        }

        const overlayOpacity = (b.heroBgOverlayOpacity !== undefined ? b.heroBgOverlayOpacity : 50) / 100;
        const overlayEl = hasBgMedia
          ? `<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,${overlayOpacity});backdrop-filter:${
              b.heroBgBlur ? "blur(4px)" : "none"
            };z-index:2"></div>`
          : "";

        const heroBtn = b.buttonText
          ? `<div style="margin-top:32px;${btnAlign}"><a href="${safe(
              b.buttonUrl || "#"
            )}" target="_top" style="display:inline-block;background:#4f46e5;color:white;padding:15px 36px;border-radius:14px;text-decoration:none;font-weight:700;font-size:15px;box-shadow:0 8px 24px rgba(79,70,229,0.35);transition:all 0.2s">${safe(
              b.buttonText
            )}</a></div>`
          : "";

        // Supporting inline media beside or below text
        let inlineMediaEl = "";
        if (b.heroMediaType === "image" && b.imageUrl) {
          inlineMediaEl = `<div style="overflow:hidden;border-radius:24px;box-shadow:0 12px 32px rgba(0,0,0,0.25);${
            b.heroMediaShape === "square" ? "aspect-ratio:1/1;" : "aspect-ratio:16/9;"
          }"><img src="${safe(b.imageUrl)}" alt="${safe(
            b.title
          )}" style="width:100%;height:100%;object-fit:cover;display:block"/></div>`;
        } else if (b.heroMediaType === "video" && b.videoUrl) {
          inlineMediaEl = `<div style="overflow:hidden;border-radius:24px;box-shadow:0 12px 32px rgba(0,0,0,0.25);${
            b.heroMediaShape === "square" ? "aspect-ratio:1/1;" : "aspect-ratio:16/9;"
          }"><iframe src="${safe(
            b.videoUrl
          )}" style="width:100%;height:100%;border:0;display:block" allowfullscreen allow="autoplay;encrypted-media"></iframe></div>`;
        }

        let innerContent = "";
        if (inlineMediaEl && b.heroMediaPosition !== "bottom") {
          const isMediaLeft = b.heroMediaPosition === "left";
          innerContent = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:48px;align-items:center">
              ${isMediaLeft ? `<div style="width:100%">${inlineMediaEl}</div>` : ""}
              <div class="hero-text-wrap" style="width:100%;text-align:${textAlign}">
                <h1 style="font-size:clamp(30px, 4.5vw, ${b.fontSize || 48}px);font-weight:900;line-height:1.12;letter-spacing:-0.03em">${safe(
            b.title
          )}</h1>
                ${b.text ? `<p style="margin-top:16px;opacity:0.9;font-size:clamp(16px, 1.8vw, 19px);line-height:1.6;font-weight:400">${safe(b.text)}</p>` : ""}
                ${heroBtn}
              </div>
              ${!isMediaLeft ? `<div style="width:100%">${inlineMediaEl}</div>` : ""}
            </div>
          `;
        } else {
          innerContent = `
            <div class="hero-text-wrap" style="max-width:64%;width:100%;${wrapMargin}text-align:${textAlign}">
              <h1 style="font-size:clamp(32px, 5.5vw, ${b.fontSize || 52}px);font-weight:900;line-height:1.12;letter-spacing:-0.03em">${safe(
            b.title
          )}</h1>
              ${
                b.text
                  ? `<p style="margin-top:18px;opacity:0.9;font-size:clamp(16px, 2vw, 20px);line-height:1.65;font-weight:400">${safe(
                      b.text
                    )}</p>`
                  : ""
              }
              ${heroBtn}
              ${inlineMediaEl ? `<div style="margin-top:40px;max-width:860px;margin-left:auto;margin-right:auto">${inlineMediaEl}</div>` : ""}
            </div>
          `;
        }

        return `
          <section style="position:relative;background:${bgStyle};color:${
          b.color || "#ffffff"
        };padding:${b.padding}px 24px;overflow:hidden">
            ${bgMediaEl}
            ${overlayEl}
            <div style="position:relative;z-index:3;max-width:1160px;margin:0 auto">
              ${innerContent}
            </div>
          </section>
        `;
      }

      // Dedicated Footer Block Generator
      if (b.type === "Footer") {
        const bgStyle = getBlockBackgroundStyle(b);
        const copyright =
          b.footerCopyright || `© ${new Date().getFullYear()} ${b.title || settings.title}. All rights reserved.`;
        const columns =
          b.footerColumns && b.footerColumns.length > 0
            ? b.footerColumns
            : [
                {
                  title: "Navigation",
                  links: [
                    { label: "Home", url: "/site/home" },
                    { label: "About", url: "/site/about" },
                    { label: "Services", url: "/site/services" },
                    { label: "Contact", url: "/site/contact" },
                  ],
                },
                {
                  title: "Company",
                  links: [
                    { label: "About Us", url: "/site/about" },
                    { label: "Services", url: "/site/services" },
                    { label: "Contact", url: "/site/contact" },
                  ],
                },
                {
                  title: "Legal",
                  links: [
                    { label: "Privacy Policy", url: "#" },
                    { label: "Terms of Service", url: "#" },
                  ],
                },
              ];
        const socials =
          b.footerSocials && b.footerSocials.length > 0
            ? b.footerSocials
            : [
                { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
                { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
                { platform: "GitHub", url: "https://github.com", icon: "gh" },
                { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
              ];

        const colsHtml = columns
          .map(
            (c) => `
          <div>
            <h4 style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;opacity:0.9;margin-bottom:16px">${safe(
              c.title
            )}</h4>
            <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px">
              ${c.links
                .map(
                  (l) =>
                    `<li><a href="${safe(
                      l.url
                    )}" target="_top" style="color:inherit;opacity:0.75;text-decoration:none;font-size:14px;transition:opacity 0.2s">${safe(
                      l.label
                    )}</a></li>`
                )
                .join("")}
            </ul>
          </div>
        `
          )
          .join("");

        const socialsHtml = socials
          .map(
            (s) => `
          <a href="${safe(
            s.url
          )}" target="_blank" rel="noopener noreferrer" style="display:inline-grid;place-items:center;width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,0.08);color:inherit;text-decoration:none;font-size:14px;font-weight:700;transition:background 0.2s" title="${safe(
              s.platform
            )}">${renderIconToHtml(s.icon, { size: 16, color: "currentColor" })}</a>
        `
          )
          .join("");

        let brandLogoHtml = "";
        if (b.footerShowLogo !== false) {
          if (b.footerLogoType === "image" && b.footerLogoUrl) {
            brandLogoHtml = `<img src="${safe(b.footerLogoUrl)}" alt="Logo" style="width:34px;height:34px;object-fit:contain;border-radius:10px;background:rgba(255,255,255,0.08)"/>`;
          } else {
            brandLogoHtml = `<span style="display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;background:#4f46e5;color:white;font-weight:bold">${renderIconToHtml(b.footerLogoIcon, { size: 18, color: "white" })}</span>`;
          }
        }

        return `
          <footer style="background:${bgStyle};color:${b.color};padding:${
          b.padding
        }px 24px;border-top:1px solid rgba(255,255,255,0.08)">
            <div style="max-width:1120px;margin:0 auto">
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:40px;margin-bottom:48px">
                <div style="max-width:320px">
                  <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
                    ${brandLogoHtml}
                    <span style="font-size:18px;font-weight:900;letter-spacing:-0.02em">${safe(
                      b.title || settings.title
                    )}</span>
                  </div>
                  ${
                    b.text
                      ? `<p style="opacity:0.75;font-size:14px;line-height:1.6;margin-bottom:20px">${safe(b.text)}</p>`
                      : ""
                  }
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    ${socialsHtml}
                  </div>
                </div>
                ${colsHtml}
              </div>
              <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:28px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;opacity:0.7;font-size:13px">
                <p>${safe(copyright)}</p>
                <p>Designed with SiteCraft Single-Site CMS</p>
              </div>
            </div>
          </footer>
        `;
      }

      const bgStyle = getBlockBackgroundStyle(b);

      let extra = "";
      if (b.type === "Button") {
        if (b.buttonText) {
          extra = `<div style="margin-top:28px;${btnAlign}"><a href="${safe(
            b.buttonUrl || "#"
          )}" target="_top" style="display:inline-block;background:#4f46e5;color:white;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:700;font-size:15px;box-shadow:0 4px 14px rgba(79,70,229,0.35);transition:all 0.2s">${safe(
            b.buttonText
          )}</a></div>`;
        }
      } else if (b.type === "Columns" || b.type === "Features") {
        extra = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px;margin-top:40px;text-align:left"><div style="background:rgba(0,0,0,0.04);border:1px solid rgba(0,0,0,0.06);padding:28px;border-radius:18px"><div style="font-size:24px;margin-bottom:12px">⚡</div><h4 style="font-weight:800;font-size:18px;margin-bottom:8px">Strategy & Direction</h4><p style="opacity:0.8;font-size:14px;line-height:1.6">Creating cohesive visual stories that resonate with your audience.</p></div><div style="background:rgba(0,0,0,0.04);border:1px solid rgba(0,0,0,0.06);padding:28px;border-radius:18px"><div style="font-size:24px;margin-bottom:12px">🎨</div><h4 style="font-weight:800;font-size:18px;margin-bottom:8px">Interactive Design</h4><p style="opacity:0.8;font-size:14px;line-height:1.6">High-craft digital interfaces and mobile responsive layouts.</p></div><div style="background:rgba(0,0,0,0.04);border:1px solid rgba(0,0,0,0.06);padding:28px;border-radius:18px"><div style="font-size:24px;margin-bottom:12px">🚀</div><h4 style="font-weight:800;font-size:18px;margin-bottom:8px">Rapid Deployment</h4><p style="opacity:0.8;font-size:14px;line-height:1.6">Instant publishing to custom subdomains with zero server hassle.</p></div></div>`;
      }

      return `<section style="background:${bgStyle};color:${b.color};padding:${
        b.padding
      }px 24px;text-align:${textAlign}"><div style="max-width:1120px;margin:0 auto"><h2 style="font-size:${
        b.fontSize
      }px;font-weight:800;line-height:1.15;letter-spacing:-0.025em">${safe(b.title)}</h2>${
        b.text
          ? `<p style="margin-top:14px;opacity:0.85;font-size:16px;line-height:1.6;max-width:700px;${wrapMargin}">${safe(
              b.text
            )}</p>`
          : ""
      }${extra}</div></section>`;
    })
    .join("\n");

  const hasCustomFooter = (page?.sections || []).some((s) => s.type === "Footer");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safe(page.title)} — ${safe(settings.title)}</title>
  <meta name="description" content="${safe(settings.description)}"/>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; -webkit-font-smoothing: antialiased; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif; color: #0f172a; line-height: 1.6; background: #fafbfe; }
    header { background: white; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 50; width: 100%; }
    .header-inner { max-width: 1120px; margin: 0 auto; height: 68px; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; }
    .brand { font-size: 18px; font-weight: 800; color: #0f172a; text-decoration: none; display: flex; align-items: center; gap: 10px; max-width: 75%; }
    .brand-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .desktop-nav { display: flex; align-items: center; gap: 6px; }
    .mobile-menu-btn { display: none; width: 40px; height: 40px; border-radius: 12px; border: 1px solid #e2e8f0; background: #f8fafc; color: #0f172a; cursor: pointer; align-items: center; justify-content: center; transition: all 0.15s ease; }
    .mobile-menu-btn:hover { background: #f1f5f9; border-color: #cbd5e1; }
    .mobile-drawer { display: none; position: absolute; top: 100%; left: 0; right: 0; z-index: 999; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #cbd5e1; background: rgba(255, 255, 255, 0.98); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); padding: 12px 16px 16px; box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.15); animation: slideDown 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
    .mobile-drawer.open { display: block; }
    .mobile-nav-link { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-radius: 12px; font-size: 15px; font-weight: 700; text-decoration: none; color: #334155; transition: background 0.15s; }
    .mobile-nav-link:hover, .mobile-nav-link.active { background: #eef2ff; color: #4f46e5; }
    @keyframes slideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
    footer.default-foot { border-top: 1px solid #e2e8f0; padding: 48px 24px; text-align: center; color: #94a3b8; font-size: 13px; background: white; }
    @media (max-width: 768px) {
      .desktop-nav, .desktop-cta { display: none !important; }
      .mobile-menu-btn { display: inline-flex !important; }
      .header-inner { height: 60px; padding: 0 16px; }
      .hero-text-wrap { max-width: 100% !important; }
      section { padding-left: 16px !important; padding-right: 16px !important; }
      .footer-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
    }
  </style>
</head>
<body>
  <header style="background:${headerBg};color:${headerColor};border-bottom:1px solid #e2e8f0;position:${headerSticky ? "sticky" : "relative"};top:0;z-index:50;width:100%">
    <div class="header-inner">
      <a href="/site/home" target="_top" class="brand" style="color:inherit">
        ${logoHtml}
        <span class="brand-title">${brandTitle}</span>
      </a>
      <div style="display:flex;align-items:center">
        <nav class="desktop-nav">
          ${navLinks}
        </nav>
        <div class="desktop-cta">
          ${ctaHtml}
        </div>
      </div>
      <button id="mobile-menu-btn" class="mobile-menu-btn" aria-label="Toggle navigation menu" style="color:inherit;border-color:currentColor">
        <svg id="hamburger-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" y1="6" x2="20" y2="6"></line>
          <line x1="4" y1="12" x2="20" y2="12"></line>
          <line x1="4" y1="18" x2="20" y2="18"></line>
        </svg>
        <svg id="close-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:none">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div id="mobile-drawer" class="mobile-drawer" style="background:${headerBg};color:${headerColor}">
      <nav style="display:flex;flex-direction:column;gap:4px">
        ${mobileNavLinks}
      </nav>
      ${mobileCtaHtml}
    </div>
  </header>
  <main>
    ${sectionsHtml}
  </main>
  ${
    hasCustomFooter
      ? ""
      : `
  <footer style="background:#0c1222;color:#ffffff;padding:60px 24px 36px;border-top:1px solid rgba(255,255,255,0.08)">
    <div style="max-width:1120px;margin:0 auto">
      <div class="footer-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:40px;margin-bottom:40px">
        <div style="max-width:320px">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
            <span style="display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;background:#4f46e5;color:white;font-weight:bold">✦</span>
            <span style="font-size:18px;font-weight:900;letter-spacing:-0.02em">${safe(settings.title)}</span>
          </div>
          <p style="opacity:0.75;font-size:14px;line-height:1.6;margin-bottom:20px">${safe(
            settings.tagline || settings.description
          )}</p>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" style="display:inline-grid;place-items:center;width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.08);color:inherit;text-decoration:none;font-size:13px;font-weight:700">𝕏</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style="display:inline-grid;place-items:center;width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.08);color:inherit;text-decoration:none;font-size:13px;font-weight:700">in</a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" style="display:inline-grid;place-items:center;width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.08);color:inherit;text-decoration:none;font-size:13px;font-weight:700">gh</a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style="display:inline-grid;place-items:center;width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.08);color:inherit;text-decoration:none;font-size:13px;font-weight:700">ig</a>
          </div>
        </div>
        <div>
          <h4 style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;opacity:0.9;margin-bottom:14px">Navigation</h4>
          <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px">
            <li><a href="/site/home" target="_top" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">Home</a></li>
            <li><a href="/site/about" target="_top" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">About</a></li>
            <li><a href="/site/services" target="_top" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">Services</a></li>
            <li><a href="/site/contact" target="_top" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4 style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;opacity:0.9;margin-bottom:14px">Company</h4>
          <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px">
            <li><a href="/site/about" target="_top" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">About Us</a></li>
            <li><a href="/site/services" target="_top" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">Capabilities</a></li>
            <li><a href="/site/contact" target="_top" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">Careers</a></li>
          </ul>
        </div>
        <div>
          <h4 style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;opacity:0.9;margin-bottom:14px">Legal</h4>
          <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px">
            <li><a href="#" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">Privacy Policy</a></li>
            <li><a href="#" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">Terms of Service</a></li>
            <li><a href="#" style="color:inherit;opacity:0.75;text-decoration:none;font-size:13px">Security</a></li>
          </ul>
        </div>
      </div>
      <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;opacity:0.7;font-size:12px">
        <p>© ${new Date().getFullYear()} ${safe(settings.title)}. All rights reserved.</p>
        <p>Published with SiteCraft CMS</p>
      </div>
    </div>
  </footer>
`
  }
  <script>
    (function() {
      var btn = document.getElementById('mobile-menu-btn');
      var drawer = document.getElementById('mobile-drawer');
      var hIcon = document.getElementById('hamburger-icon');
      var cIcon = document.getElementById('close-icon');
      if (btn && drawer) {
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          var isOpen = drawer.classList.toggle('open');
          if (hIcon && cIcon) {
            hIcon.style.display = isOpen ? 'none' : 'block';
            cIcon.style.display = isOpen ? 'block' : 'none';
          }
        });
        document.addEventListener('click', function(e) {
          if (!drawer.contains(e.target) && !btn.contains(e.target)) {
            drawer.classList.remove('open');
            if (hIcon && cIcon) {
              hIcon.style.display = 'block';
              cIcon.style.display = 'none';
            }
          }
        });
      }
    })();
  </script>
</body>
</html>`;
}

