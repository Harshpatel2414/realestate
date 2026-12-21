// Form definitions for the admin editors. Each field's `key` is a dotted path into the edited object.

export type Field = {
  key: string;
  label: string;
  type:
    | "text" | "textarea" | "url" | "number" | "toggle" | "select" | "icon"
    | "image" | "images" | "gallery" | "document" | "strings" | "list";
  hint?: string;
  rows?: number;
  half?: boolean;
  options?: { value: string; label: string }[];
  /** For "list": fields of each item, the singular name, and which item field to show as its title. */
  fields?: Field[];
  itemLabel?: string;
  titleKey?: string;
};
export type Section = { title: string; description?: string; fields: Field[] };

const iconItem = (label: string): Field[] => [
  { key: "icon", label: "Icon", type: "icon", half: true },
  { key: "title", label: "Title", type: "text", half: true },
  { key: "text", label: `${label} text`, type: "textarea", rows: 2 },
];
const heading = (path: string): Field[] => [
  { key: `${path}.eyebrow`, label: "Small label", type: "text", half: true },
  { key: `${path}.title`, label: "Heading", type: "text", half: true },
];
const pageHero = (): Section => ({
  title: "Page banner",
  description: "The large image header at the top of the page.",
  fields: [
    { key: "hero.title", label: "Title", type: "text" },
    { key: "hero.subtitle", label: "Subtitle", type: "textarea", rows: 2 },
    { key: "hero.image", label: "Background image", type: "image" },
  ],
});

export const CONTENT_SCHEMAS: Record<string, { title: string; path: string; sections: Section[] }> = {
  settings: {
    title: "Site settings",
    path: "/",
    sections: [
      {
        title: "Brand",
        fields: [
          { key: "siteName", label: "Company name", type: "text", half: true },
          { key: "tagline", label: "Tagline", type: "text", half: true },
          { key: "logoUrl", label: "Logo (optional, shown instead of the monogram)", type: "image" },
          { key: "footerAbout", label: "Footer description", type: "textarea", rows: 3 },
          { key: "seoDescription", label: "Search engine description", type: "textarea", rows: 2, hint: "Shown by Google under your site name. Around 155 characters." },
        ],
      },
      {
        title: "Contact details",
        description: "Used in the header, footer and contact page.",
        fields: [
          { key: "phone", label: "Phone", type: "text", half: true },
          { key: "email", label: "Email", type: "text", half: true },
          { key: "whatsapp", label: "WhatsApp number", type: "text", half: true },
          { key: "officeHours", label: "Office hours", type: "text", half: true },
          { key: "address", label: "Address", type: "textarea", rows: 2 },
        ],
      },
      {
        title: "Social links",
        fields: [
          { key: "socials.facebook", label: "Facebook", type: "url", half: true },
          { key: "socials.instagram", label: "Instagram", type: "url", half: true },
          { key: "socials.linkedin", label: "LinkedIn", type: "url", half: true },
          { key: "socials.youtube", label: "YouTube", type: "url", half: true },
          { key: "socials.x", label: "X / Twitter", type: "url", half: true },
        ],
      },
    ],
  },

  home: {
    title: "Home page",
    path: "/",
    sections: [
      {
        title: "Hero",
        description: "Full-screen slideshow with the site logo in the centre and the buttons below it.",
        fields: [
          { key: "hero.title", label: "Headline (not shown; used by search engines and screen readers)", type: "text" },
          { key: "hero.images", label: "Slideshow images", type: "images" },
          { key: "hero.primaryLabel", label: "Main button text", type: "text", half: true },
          { key: "hero.primaryLink", label: "Main button link", type: "text", half: true },
          { key: "hero.secondaryLabel", label: "Second button text", type: "text", half: true },
          { key: "hero.secondaryLink", label: "Second button link", type: "text", half: true },
        ],
      },
      {
        title: "Numbers",
        fields: [
          { key: "stats", label: "Stats", type: "list", itemLabel: "stat", titleKey: "label", fields: [
            { key: "value", label: "Number", type: "text", half: true },
            { key: "label", label: "Label", type: "text", half: true },
          ] },
        ],
      },
      {
        title: "Introduction",
        fields: [
          ...heading("intro"),
          { key: "intro.text", label: "Text", type: "textarea", rows: 5, hint: "Leave a blank line between paragraphs." },
          { key: "intro.image", label: "Image", type: "image" },
          { key: "intro.points", label: "Key points (one per line)", type: "strings" },
        ],
      },
      {
        title: "Featured projects",
        description: "Projects marked as Featured appear here.",
        fields: [...heading("featured"), { key: "featured.text", label: "Text", type: "textarea", rows: 2 }],
      },
      {
        title: "Why choose us",
        fields: [...heading("why"), { key: "why.items", label: "Reasons", type: "list", itemLabel: "reason", titleKey: "title", fields: iconItem("Reason") }],
      },
      {
        title: "Testimonials",
        fields: [
          ...heading("testimonials"),
          { key: "testimonials.items", label: "Testimonials", type: "list", itemLabel: "testimonial", titleKey: "name", fields: [
            { key: "quote", label: "Quote", type: "textarea", rows: 3 },
            { key: "name", label: "Name", type: "text", half: true },
            { key: "role", label: "Role / project", type: "text", half: true },
            { key: "image", label: "Photo", type: "image" },
          ] },
        ],
      },
      {
        title: "Call to action",
        description: "Banner near the bottom of the Home and About pages.",
        fields: [
          { key: "cta.title", label: "Heading", type: "text" },
          { key: "cta.text", label: "Text", type: "textarea", rows: 2 },
          { key: "cta.buttonLabel", label: "Button text", type: "text", half: true },
          { key: "cta.buttonLink", label: "Button link", type: "text", half: true },
          { key: "cta.image", label: "Background image", type: "image" },
        ],
      },
    ],
  },

  about: {
    title: "About page",
    path: "/about",
    sections: [
      pageHero(),
      {
        title: "Our story",
        fields: [
          ...heading("story"),
          { key: "story.text", label: "Text", type: "textarea", rows: 7, hint: "Leave a blank line between paragraphs." },
          { key: "story.image", label: "Image", type: "image" },
        ],
      },
      {
        title: "Mission & vision",
        fields: [
          { key: "mission.title", label: "Mission heading", type: "text", half: true },
          { key: "vision.title", label: "Vision heading", type: "text", half: true },
          { key: "mission.text", label: "Mission", type: "textarea", rows: 3, half: true },
          { key: "vision.text", label: "Vision", type: "textarea", rows: 3, half: true },
        ],
      },
      {
        title: "Values",
        fields: [...heading("values"), { key: "values.items", label: "Values", type: "list", itemLabel: "value", titleKey: "title", fields: iconItem("Value") }],
      },
      {
        title: "Milestones",
        fields: [
          ...heading("milestones"),
          { key: "milestones.items", label: "Milestones", type: "list", itemLabel: "milestone", titleKey: "year", fields: [
            { key: "year", label: "Year", type: "text", half: true },
            { key: "title", label: "Title", type: "text", half: true },
            { key: "text", label: "Description", type: "textarea", rows: 2 },
          ] },
        ],
      },
      {
        title: "Leadership",
        fields: [
          ...heading("team"),
          { key: "team.items", label: "People", type: "list", itemLabel: "person", titleKey: "name", fields: [
            { key: "name", label: "Name", type: "text", half: true },
            { key: "role", label: "Role", type: "text", half: true },
            { key: "image", label: "Photo", type: "image" },
          ] },
        ],
      },
    ],
  },

  projects: {
    title: "Projects page",
    path: "/projects",
    sections: [
      pageHero(),
      {
        title: "Project categories",
        description: "Headings and intros for the three project groups.",
        fields: (["ongoing", "upcoming", "completed"] as const).flatMap((s) => [
          { key: `sections.${s}.title`, label: `${s[0].toUpperCase() + s.slice(1)}: heading`, type: "text" as const, half: true },
          { key: `sections.${s}.text`, label: "Intro", type: "text" as const, half: true },
        ]),
      },
    ],
  },

  contact: {
    title: "Contact page",
    path: "/contact",
    sections: [
      pageHero(),
      {
        title: "Introduction",
        description: "Phone, email, address and hours come from Site settings.",
        fields: [
          { key: "intro.title", label: "Heading", type: "text" },
          { key: "intro.text", label: "Text", type: "textarea", rows: 3 },
        ],
      },
      {
        title: "Offices",
        fields: [
          { key: "offices", label: "Offices", type: "list", itemLabel: "office", titleKey: "name", fields: [
            { key: "name", label: "Name", type: "text", half: true },
            { key: "phone", label: "Phone", type: "text", half: true },
            { key: "email", label: "Email", type: "text", half: true },
            { key: "address", label: "Address", type: "text", half: true },
          ] },
        ],
      },
      {
        title: "Form & map",
        fields: [
          { key: "form.title", label: "Form heading", type: "text", half: true },
          { key: "form.text", label: "Form text", type: "text", half: true },
          { key: "mapEmbedUrl", label: "Google Maps embed URL", type: "url", hint: "e.g. https://www.google.com/maps?q=Your+Address&output=embed" },
        ],
      },
    ],
  },
};

export const PROJECT_SCHEMA: Section[] = [
  {
    title: "Basics",
    fields: [
      { key: "title", label: "Project name", type: "text", half: true },
      { key: "slug", label: "URL slug", type: "text", half: true, hint: "Leave empty to generate from the name." },
      { key: "status", label: "Stage", type: "select", half: true, options: [
        { value: "ongoing", label: "Ongoing" }, { value: "upcoming", label: "Upcoming" }, { value: "completed", label: "Completed" },
      ] },
      { key: "type", label: "Type", type: "text", half: true, hint: "Residential, Commercial, Villas…" },
      { key: "tagline", label: "Tagline", type: "text" },
      { key: "location", label: "Locality", type: "text", half: true },
      { key: "city", label: "City", type: "text", half: true },
    ],
  },
  {
    title: "Key details",
    fields: [
      { key: "price", label: "Starting price", type: "text", half: true },
      { key: "configurations", label: "Configurations", type: "text", half: true },
      { key: "area", label: "Carpet area", type: "text", half: true },
      { key: "possession", label: "Possession / completion", type: "text", half: true },
      { key: "landArea", label: "Land parcel", type: "text", half: true },
      { key: "units", label: "Total units", type: "text", half: true },
      { key: "rera", label: "RERA number", type: "text", half: true },
      { key: "progress", label: "Construction progress (%)", type: "number", half: true, hint: "Shown for ongoing projects." },
    ],
  },
  {
    title: "Configurations & pricing",
    description: "Unit types shown as a price table on the project page.",
    fields: [
      { key: "unitTypes", label: "Unit types", type: "list", itemLabel: "unit type", titleKey: "type", fields: [
        { key: "type", label: "Type (e.g. 2 BHK)", type: "text", half: true },
        { key: "area", label: "Carpet area", type: "text", half: true },
        { key: "price", label: "Price", type: "text", half: true },
      ] },
    ],
  },
  {
    title: "Overview",
    fields: [
      { key: "overview", label: "Description", type: "textarea", rows: 7, hint: "Leave a blank line between paragraphs." },
      { key: "highlights", label: "Highlights (one per line)", type: "strings" },
    ],
  },
  {
    title: "Images",
    fields: [
      { key: "coverImage", label: "Cover image", type: "image" },
      { key: "gallery", label: "Gallery", type: "gallery" },
    ],
  },
  {
    title: "Amenities",
    fields: [
      { key: "amenities", label: "Amenities", type: "list", itemLabel: "amenity", titleKey: "name", fields: [
        { key: "icon", label: "Icon", type: "icon", half: true },
        { key: "name", label: "Name", type: "text", half: true },
      ] },
    ],
  },
  {
    title: "Architecture plans",
    description: "Master plan, floor plans and unit layouts.",
    fields: [
      { key: "plans", label: "Plans", type: "list", itemLabel: "plan", titleKey: "title", fields: [
        { key: "title", label: "Title", type: "text", half: true },
        { key: "subtitle", label: "Subtitle (e.g. carpet area)", type: "text", half: true },
        { key: "image", label: "Plan image", type: "image" },
      ] },
    ],
  },
  {
    title: "Specifications",
    fields: [
      { key: "specifications", label: "Specifications", type: "list", itemLabel: "specification", titleKey: "label", fields: [
        { key: "label", label: "Item", type: "text", half: true },
        { key: "value", label: "Details", type: "text", half: true },
      ] },
    ],
  },
  {
    title: "Brochure & location",
    fields: [
      { key: "brochure", label: "Brochure PDF", type: "document" },
      { key: "mapEmbedUrl", label: "Google Maps embed URL", type: "url", hint: "e.g. https://www.google.com/maps?q=Baner,+Pune&output=embed" },
      { key: "nearby", label: "Nearby places", type: "list", itemLabel: "place", titleKey: "name", fields: [
        { key: "name", label: "Place", type: "text", half: true },
        { key: "distance", label: "Distance / time", type: "text", half: true },
      ] },
    ],
  },
];
