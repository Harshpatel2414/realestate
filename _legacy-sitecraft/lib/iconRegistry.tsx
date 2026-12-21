"use client";

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  // Social & Brands
  FaXTwitter,
  FaLinkedin,
  FaGithub,
  FaInstagram,
  FaYoutube,
  FaFacebook,
  FaTiktok,
  FaDiscord,
  FaWhatsapp,
  FaTelegram,
  FaThreads,
  FaReddit,
  FaTwitch,
  FaSpotify,
  FaSlack,
  FaFigma,
  FaDribbble,
  FaBehance,
  FaMedium,
  FaPinterest,
  FaSnapchat,
  FaGoogle,
  FaApple,
  FaMicrosoft,
  FaAmazon,
  FaStripe,
  FaPaypal,
  FaShopify,
  FaWordpress,

  // Features, Tech & Development
  FaRocket,
  FaBolt,
  FaShieldHalved,
  FaLock,
  FaKey,
  FaCode,
  FaTerminal,
  FaServer,
  FaDatabase,
  FaCloud,
  FaMicrochip,
  FaMemory,
  FaGear,
  FaWrench,
  FaSliders,
  FaChartLine,
  FaChartPie,
  FaChartBar,
  FaGaugeHigh,
  FaMobileScreen,
  FaLaptop,
  FaDesktop,
  FaWifi,
  FaNetworkWired,
  FaLayerGroup,
  FaCubes,
  FaCube,
  FaCompass,
  FaGlobe,
  FaBrain,
  FaRobot,
  FaWandMagicSparkles,

  // Brand Logo Badges & Creative
  FaStar,
  FaCrown,
  FaGem,
  FaFire,
  FaHeart,
  FaLightbulb,
  FaBullseye,
  FaAward,
  FaMedal,
  FaTrophy,
  FaInfinity,
  FaAtom,
  FaFeather,
  FaPalette,
  FaEye,

  // Business & Commerce
  FaBriefcase,
  FaBuilding,
  FaShop,
  FaCartShopping,
  FaBagShopping,
  FaCreditCard,
  FaWallet,
  FaDollarSign,
  FaCoins,
  FaPiggyBank,
  FaHandshake,
  FaUsers,
  FaUserTie,
  FaUserCheck,
  FaCertificate,
  FaTruckFast,
  FaBox,
  FaReceipt,
  FaPercent,
  FaTag,

  // Communication & Contact
  FaEnvelope,
  FaPhone,
  FaPhoneVolume,
  FaComments,
  FaCommentDots,
  FaPaperPlane,
  FaLocationDot,
  FaMap,
  FaHeadphones,
  FaBell,
  FaAt,
  FaShareNodes,
  FaAddressBook,
  FaBullhorn,

  // Interface & Media
  FaCheck,
  FaCheckDouble,
  FaXmark,
  FaPlus,
  FaMinus,
  FaMagnifyingGlass,
  FaArrowRight,
  FaArrowLeft,
  FaArrowUp,
  FaArrowDown,
  FaArrowUpRightFromSquare,
  FaDownload,
  FaUpload,
  FaCloudArrowDown,
  FaCalendarDays,
  FaClock,
  FaHourglassHalf,
  FaImage,
  FaCamera,
  FaVideo,
  FaPlay,
  FaCirclePlay,
  FaVolumeHigh,
  FaMusic,
  FaFileLines,
  FaFolderOpen,
  FaTrash,
  FaPen,
  FaSun,
  FaMoon,
  FaCircleInfo,
  FaCircleQuestion,
} from "react-icons/fa6";

export interface IconItem {
  id: string;
  name: string;
  category:
    | "Brands & Social"
    | "Features & Tech"
    | "Brand Badges"
    | "Business & Commerce"
    | "Communication"
    | "Interface & Media";
  keywords: string[];
  Component: React.ComponentType<{
    size?: number | string;
    className?: string;
    color?: string;
    style?: React.CSSProperties;
  }>;
}

export const ICON_CATEGORIES = [
  "All",
  "Brands & Social",
  "Features & Tech",
  "Brand Badges",
  "Business & Commerce",
  "Communication",
  "Interface & Media",
] as const;

export const ICON_CATALOG: IconItem[] = [
  // Brands & Social
  { id: "FaXTwitter", name: "X / Twitter", category: "Brands & Social", keywords: ["twitter", "x", "social", "tweet"], Component: FaXTwitter },
  { id: "FaLinkedin", name: "LinkedIn", category: "Brands & Social", keywords: ["linkedin", "social", "business", "career"], Component: FaLinkedin },
  { id: "FaGithub", name: "GitHub", category: "Brands & Social", keywords: ["github", "git", "code", "repo", "developer"], Component: FaGithub },
  { id: "FaInstagram", name: "Instagram", category: "Brands & Social", keywords: ["instagram", "photo", "social", "ig"], Component: FaInstagram },
  { id: "FaYoutube", name: "YouTube", category: "Brands & Social", keywords: ["youtube", "video", "channel", "play", "yt"], Component: FaYoutube },
  { id: "FaFacebook", name: "Facebook", category: "Brands & Social", keywords: ["facebook", "meta", "social", "fb"], Component: FaFacebook },
  { id: "FaTiktok", name: "TikTok", category: "Brands & Social", keywords: ["tiktok", "video", "shorts", "social"], Component: FaTiktok },
  { id: "FaDiscord", name: "Discord", category: "Brands & Social", keywords: ["discord", "chat", "community", "gaming"], Component: FaDiscord },
  { id: "FaWhatsapp", name: "WhatsApp", category: "Brands & Social", keywords: ["whatsapp", "chat", "message", "call"], Component: FaWhatsapp },
  { id: "FaTelegram", name: "Telegram", category: "Brands & Social", keywords: ["telegram", "chat", "messenger"], Component: FaTelegram },
  { id: "FaThreads", name: "Threads", category: "Brands & Social", keywords: ["threads", "meta", "social"], Component: FaThreads },
  { id: "FaReddit", name: "Reddit", category: "Brands & Social", keywords: ["reddit", "community", "forum"], Component: FaReddit },
  { id: "FaTwitch", name: "Twitch", category: "Brands & Social", keywords: ["twitch", "stream", "gaming"], Component: FaTwitch },
  { id: "FaSpotify", name: "Spotify", category: "Brands & Social", keywords: ["spotify", "music", "audio", "podcast"], Component: FaSpotify },
  { id: "FaSlack", name: "Slack", category: "Brands & Social", keywords: ["slack", "team", "chat", "work"], Component: FaSlack },
  { id: "FaFigma", name: "Figma", category: "Brands & Social", keywords: ["figma", "design", "ui", "ux"], Component: FaFigma },
  { id: "FaDribbble", name: "Dribbble", category: "Brands & Social", keywords: ["dribbble", "design", "portfolio"], Component: FaDribbble },
  { id: "FaBehance", name: "Behance", category: "Brands & Social", keywords: ["behance", "design", "portfolio"], Component: FaBehance },
  { id: "FaMedium", name: "Medium", category: "Brands & Social", keywords: ["medium", "blog", "articles"], Component: FaMedium },
  { id: "FaPinterest", name: "Pinterest", category: "Brands & Social", keywords: ["pinterest", "pin", "board"], Component: FaPinterest },
  { id: "FaSnapchat", name: "Snapchat", category: "Brands & Social", keywords: ["snapchat", "snap", "social"], Component: FaSnapchat },
  { id: "FaGoogle", name: "Google", category: "Brands & Social", keywords: ["google", "search", "gmail"], Component: FaGoogle },
  { id: "FaApple", name: "Apple", category: "Brands & Social", keywords: ["apple", "mac", "ios", "iphone"], Component: FaApple },
  { id: "FaMicrosoft", name: "Microsoft", category: "Brands & Social", keywords: ["microsoft", "windows", "office"], Component: FaMicrosoft },
  { id: "FaAmazon", name: "Amazon", category: "Brands & Social", keywords: ["amazon", "store", "ecommerce"], Component: FaAmazon },
  { id: "FaStripe", name: "Stripe", category: "Brands & Social", keywords: ["stripe", "payment", "checkout"], Component: FaStripe },
  { id: "FaPaypal", name: "PayPal", category: "Brands & Social", keywords: ["paypal", "payment", "money"], Component: FaPaypal },
  { id: "FaShopify", name: "Shopify", category: "Brands & Social", keywords: ["shopify", "ecommerce", "store"], Component: FaShopify },
  { id: "FaWordpress", name: "WordPress", category: "Brands & Social", keywords: ["wordpress", "cms", "blog"], Component: FaWordpress },

  // Brand Badges
  { id: "FaRocket", name: "Rocket Launch", category: "Brand Badges", keywords: ["rocket", "launch", "fast", "speed", "startup", "boost"], Component: FaRocket },
  { id: "FaBolt", name: "Lightning Bolt", category: "Brand Badges", keywords: ["bolt", "lightning", "energy", "power", "fast", "electric"], Component: FaBolt },
  { id: "FaStar", name: "Star Favorite", category: "Brand Badges", keywords: ["star", "rating", "favorite", "quality", "review"], Component: FaStar },
  { id: "FaCrown", name: "Royal Crown", category: "Brand Badges", keywords: ["crown", "vip", "premium", "leader", "best"], Component: FaCrown },
  { id: "FaGem", name: "Gem Diamond", category: "Brand Badges", keywords: ["gem", "diamond", "luxury", "valuable", "crystal"], Component: FaGem },
  { id: "FaFire", name: "Fire Trending", category: "Brand Badges", keywords: ["fire", "hot", "trending", "flame", "popular"], Component: FaFire },
  { id: "FaHeart", name: "Heart Love", category: "Brand Badges", keywords: ["heart", "love", "favorite", "like", "health"], Component: FaHeart },
  { id: "FaLightbulb", name: "Lightbulb Idea", category: "Brand Badges", keywords: ["lightbulb", "idea", "creativity", "innovation"], Component: FaLightbulb },
  { id: "FaBullseye", name: "Bullseye Target", category: "Brand Badges", keywords: ["target", "goal", "accuracy", "mission", "aim"], Component: FaBullseye },
  { id: "FaAward", name: "Award Medal", category: "Brand Badges", keywords: ["award", "prize", "trophy", "winner", "achievement"], Component: FaAward },
  { id: "FaMedal", name: "Medal Honor", category: "Brand Badges", keywords: ["medal", "champion", "honor", "first"], Component: FaMedal },
  { id: "FaTrophy", name: "Trophy Winner", category: "Brand Badges", keywords: ["trophy", "cup", "champion", "winner"], Component: FaTrophy },
  { id: "FaInfinity", name: "Infinity Forever", category: "Brand Badges", keywords: ["infinity", "forever", "unlimited", "loop"], Component: FaInfinity },
  { id: "FaAtom", name: "Atom Science", category: "Brand Badges", keywords: ["atom", "science", "react", "physics"], Component: FaAtom },
  { id: "FaFeather", name: "Feather Elegant", category: "Brand Badges", keywords: ["feather", "light", "blog", "write", "elegant"], Component: FaFeather },
  { id: "FaPalette", name: "Palette Theme", category: "Brand Badges", keywords: ["palette", "art", "colors", "theme", "design"], Component: FaPalette },
  { id: "FaEye", name: "Eye Vision", category: "Brand Badges", keywords: ["eye", "view", "see", "preview", "vision"], Component: FaEye },

  // Features & Tech
  { id: "FaShieldHalved", name: "Shield Security", category: "Features & Tech", keywords: ["shield", "security", "safe", "protect", "privacy"], Component: FaShieldHalved },
  { id: "FaLock", name: "Lock Protection", category: "Features & Tech", keywords: ["lock", "secure", "password", "safety"], Component: FaLock },
  { id: "FaKey", name: "Key Access", category: "Features & Tech", keywords: ["key", "access", "auth", "login"], Component: FaKey },
  { id: "FaCode", name: "Code Bracket", category: "Features & Tech", keywords: ["code", "programming", "software", "developer", "html"], Component: FaCode },
  { id: "FaTerminal", name: "Terminal CLI", category: "Features & Tech", keywords: ["terminal", "console", "cli", "command", "shell"], Component: FaTerminal },
  { id: "FaServer", name: "Cloud Server", category: "Features & Tech", keywords: ["server", "cloud", "backend", "hosting", "infrastructure"], Component: FaServer },
  { id: "FaDatabase", name: "Database SQL", category: "Features & Tech", keywords: ["database", "sql", "data", "storage"], Component: FaDatabase },
  { id: "FaCloud", name: "Cloud SaaS", category: "Features & Tech", keywords: ["cloud", "saas", "network", "online"], Component: FaCloud },
  { id: "FaMicrochip", name: "AI Microchip", category: "Features & Tech", keywords: ["chip", "hardware", "cpu", "processor", "ai", "tech"], Component: FaMicrochip },
  { id: "FaMemory", name: "RAM Memory", category: "Features & Tech", keywords: ["memory", "ram", "hardware", "speed"], Component: FaMemory },
  { id: "FaGear", name: "Settings Gear", category: "Features & Tech", keywords: ["gear", "settings", "config", "preferences", "tools"], Component: FaGear },
  { id: "FaWrench", name: "Wrench Tool", category: "Features & Tech", keywords: ["wrench", "fix", "repair", "tools", "support"], Component: FaWrench },
  { id: "FaSliders", name: "Sliders Controls", category: "Features & Tech", keywords: ["sliders", "settings", "adjust", "filter", "options"], Component: FaSliders },
  { id: "FaChartLine", name: "Line Chart Growth", category: "Features & Tech", keywords: ["chart", "analytics", "growth", "trends", "stats"], Component: FaChartLine },
  { id: "FaChartPie", name: "Pie Chart Stats", category: "Features & Tech", keywords: ["chart", "pie", "statistics", "report"], Component: FaChartPie },
  { id: "FaChartBar", name: "Bar Chart Metrics", category: "Features & Tech", keywords: ["chart", "bar", "metrics", "analytics"], Component: FaChartBar },
  { id: "FaGaugeHigh", name: "High Speedometer", category: "Features & Tech", keywords: ["speed", "performance", "fast", "metric", "gauge"], Component: FaGaugeHigh },
  { id: "FaMobileScreen", name: "Mobile Phone", category: "Features & Tech", keywords: ["mobile", "phone", "responsive", "app", "ios"], Component: FaMobileScreen },
  { id: "FaLaptop", name: "Laptop Computer", category: "Features & Tech", keywords: ["laptop", "computer", "pc", "desktop"], Component: FaLaptop },
  { id: "FaDesktop", name: "Desktop Monitor", category: "Features & Tech", keywords: ["desktop", "screen", "display", "monitor"], Component: FaDesktop },
  { id: "FaWifi", name: "WiFi Wireless", category: "Features & Tech", keywords: ["wifi", "wireless", "internet", "connection"], Component: FaWifi },
  { id: "FaNetworkWired", name: "Network Wired", category: "Features & Tech", keywords: ["network", "ethernet", "lan", "connect"], Component: FaNetworkWired },
  { id: "FaLayerGroup", name: "Layer Group", category: "Features & Tech", keywords: ["layers", "stack", "architecture", "group"], Component: FaLayerGroup },
  { id: "FaCubes", name: "Modular Cubes", category: "Features & Tech", keywords: ["cubes", "modules", "blocks", "components"], Component: FaCubes },
  { id: "FaCube", name: "Single Cube 3D", category: "Features & Tech", keywords: ["cube", "3d", "package", "component"], Component: FaCube },
  { id: "FaCompass", name: "Compass Guide", category: "Features & Tech", keywords: ["compass", "guide", "navigation", "direction"], Component: FaCompass },
  { id: "FaGlobe", name: "Global Network", category: "Features & Tech", keywords: ["globe", "world", "earth", "international", "web"], Component: FaGlobe },
  { id: "FaBrain", name: "AI Brain", category: "Features & Tech", keywords: ["brain", "ai", "intelligence", "smart", "thinking"], Component: FaBrain },
  { id: "FaRobot", name: "Robot Bot", category: "Features & Tech", keywords: ["robot", "bot", "ai", "automation"], Component: FaRobot },
  { id: "FaWandMagicSparkles", name: "Magic Sparkles", category: "Features & Tech", keywords: ["magic", "wand", "ai", "wizard", "smart", "sparkle"], Component: FaWandMagicSparkles },

  // Business & Commerce
  { id: "FaBriefcase", name: "Business Briefcase", category: "Business & Commerce", keywords: ["briefcase", "work", "job", "portfolio", "career"], Component: FaBriefcase },
  { id: "FaBuilding", name: "Office Building", category: "Business & Commerce", keywords: ["building", "company", "office", "real estate", "corporate"], Component: FaBuilding },
  { id: "FaShop", name: "Storefront Retail", category: "Business & Commerce", keywords: ["shop", "store", "commerce", "retail"], Component: FaShop },
  { id: "FaCartShopping", name: "Shopping Cart", category: "Business & Commerce", keywords: ["cart", "shopping", "ecommerce", "buy", "store"], Component: FaCartShopping },
  { id: "FaBagShopping", name: "Shopping Bag", category: "Business & Commerce", keywords: ["bag", "shopping", "order", "purchase"], Component: FaBagShopping },
  { id: "FaCreditCard", name: "Credit Card", category: "Business & Commerce", keywords: ["credit", "card", "payment", "billing", "checkout"], Component: FaCreditCard },
  { id: "FaWallet", name: "Money Wallet", category: "Business & Commerce", keywords: ["wallet", "money", "funds", "balance"], Component: FaWallet },
  { id: "FaDollarSign", name: "Dollar Currency", category: "Business & Commerce", keywords: ["dollar", "money", "currency", "price", "cash"], Component: FaDollarSign },
  { id: "FaCoins", name: "Coins Currency", category: "Business & Commerce", keywords: ["coins", "cash", "crypto", "revenue"], Component: FaCoins },
  { id: "FaPiggyBank", name: "Piggy Bank Savings", category: "Business & Commerce", keywords: ["bank", "savings", "investment", "finance"], Component: FaPiggyBank },
  { id: "FaHandshake", name: "Partnership Handshake", category: "Business & Commerce", keywords: ["handshake", "deal", "partnership", "trust", "agreement"], Component: FaHandshake },
  { id: "FaUsers", name: "Users Team", category: "Business & Commerce", keywords: ["users", "team", "people", "group", "community"], Component: FaUsers },
  { id: "FaUserTie", name: "Executive Professional", category: "Business & Commerce", keywords: ["user", "professional", "agent", "executive"], Component: FaUserTie },
  { id: "FaUserCheck", name: "Verified Member", category: "Business & Commerce", keywords: ["user", "verified", "member", "approved"], Component: FaUserCheck },
  { id: "FaCertificate", name: "Certified Badge", category: "Business & Commerce", keywords: ["certificate", "license", "guarantee", "certified"], Component: FaCertificate },
  { id: "FaTruckFast", name: "Express Shipping", category: "Business & Commerce", keywords: ["truck", "shipping", "delivery", "fast", "order"], Component: FaTruckFast },
  { id: "FaBox", name: "Product Box", category: "Business & Commerce", keywords: ["box", "package", "product", "inventory"], Component: FaBox },
  { id: "FaReceipt", name: "Invoice Receipt", category: "Business & Commerce", keywords: ["receipt", "bill", "invoice", "statement"], Component: FaReceipt },
  { id: "FaPercent", name: "Discount Percent", category: "Business & Commerce", keywords: ["percent", "discount", "sale", "offer", "promo"], Component: FaPercent },
  { id: "FaTag", name: "Price Tag", category: "Business & Commerce", keywords: ["tag", "label", "price", "offer"], Component: FaTag },

  // Communication & Contact
  { id: "FaEnvelope", name: "Email Envelope", category: "Communication", keywords: ["email", "mail", "message", "contact", "letter", "inbox"], Component: FaEnvelope },
  { id: "FaPhone", name: "Phone Call", category: "Communication", keywords: ["phone", "call", "contact", "support", "ring"], Component: FaPhone },
  { id: "FaPhoneVolume", name: "Hotline Support", category: "Communication", keywords: ["phone", "hotline", "support", "call"], Component: FaPhoneVolume },
  { id: "FaComments", name: "Comments Chat", category: "Communication", keywords: ["comments", "chat", "conversation", "discussion"], Component: FaComments },
  { id: "FaCommentDots", name: "Message Bubble", category: "Communication", keywords: ["comment", "message", "feedback", "chat"], Component: FaCommentDots },
  { id: "FaPaperPlane", name: "Send Paper Plane", category: "Communication", keywords: ["send", "plane", "message", "submit", "deliver"], Component: FaPaperPlane },
  { id: "FaLocationDot", name: "Location Pin", category: "Communication", keywords: ["location", "pin", "map", "address", "place", "city"], Component: FaLocationDot },
  { id: "FaMap", name: "Map Navigation", category: "Communication", keywords: ["map", "location", "travel", "guide"], Component: FaMap },
  { id: "FaHeadphones", name: "Headset Support", category: "Communication", keywords: ["headphones", "support", "audio", "listen"], Component: FaHeadphones },
  { id: "FaBell", name: "Notification Bell", category: "Communication", keywords: ["bell", "notification", "alert", "reminder"], Component: FaBell },
  { id: "FaAt", name: "At Sign Mention", category: "Communication", keywords: ["at", "email", "mention", "handle"], Component: FaAt },
  { id: "FaShareNodes", name: "Share Network", category: "Communication", keywords: ["share", "social", "network", "spread"], Component: FaShareNodes },
  { id: "FaAddressBook", name: "Address Directory", category: "Communication", keywords: ["contact", "book", "directory"], Component: FaAddressBook },
  { id: "FaBullhorn", name: "Megaphone Broadcast", category: "Communication", keywords: ["megaphone", "announcement", "marketing", "promo", "broadcast"], Component: FaBullhorn },

  // Interface & Media
  { id: "FaCheck", name: "Checkmark Done", category: "Interface & Media", keywords: ["check", "done", "success", "approved", "yes"], Component: FaCheck },
  { id: "FaCheckDouble", name: "Double Check", category: "Interface & Media", keywords: ["check", "read", "delivered", "verified"], Component: FaCheckDouble },
  { id: "FaXmark", name: "Close Cross", category: "Interface & Media", keywords: ["cross", "x", "close", "cancel", "remove"], Component: FaXmark },
  { id: "FaPlus", name: "Plus Create", category: "Interface & Media", keywords: ["plus", "add", "new", "create"], Component: FaPlus },
  { id: "FaMinus", name: "Minus Decrease", category: "Interface & Media", keywords: ["minus", "remove", "decrease"], Component: FaMinus },
  { id: "FaMagnifyingGlass", name: "Search Lens", category: "Interface & Media", keywords: ["search", "find", "explore", "magnifier", "lookup"], Component: FaMagnifyingGlass },
  { id: "FaArrowRight", name: "Arrow Next", category: "Interface & Media", keywords: ["arrow", "right", "next", "forward", "go"], Component: FaArrowRight },
  { id: "FaArrowLeft", name: "Arrow Back", category: "Interface & Media", keywords: ["arrow", "left", "back", "previous"], Component: FaArrowLeft },
  { id: "FaArrowUp", name: "Arrow Up", category: "Interface & Media", keywords: ["arrow", "up", "top", "rise"], Component: FaArrowUp },
  { id: "FaArrowDown", name: "Arrow Down", category: "Interface & Media", keywords: ["arrow", "down", "bottom", "fall"], Component: FaArrowDown },
  { id: "FaArrowUpRightFromSquare", name: "External Link", category: "Interface & Media", keywords: ["external", "link", "open", "new tab"], Component: FaArrowUpRightFromSquare },
  { id: "FaDownload", name: "Download Save", category: "Interface & Media", keywords: ["download", "save", "export", "file"], Component: FaDownload },
  { id: "FaUpload", name: "Upload Send", category: "Interface & Media", keywords: ["upload", "import", "send", "file"], Component: FaUpload },
  { id: "FaCalendarDays", name: "Calendar Schedule", category: "Interface & Media", keywords: ["calendar", "date", "schedule", "event", "time"], Component: FaCalendarDays },
  { id: "FaClock", name: "Clock Time", category: "Interface & Media", keywords: ["clock", "time", "hour", "duration", "history"], Component: FaClock },
  { id: "FaImage", name: "Image Photo", category: "Interface & Media", keywords: ["image", "photo", "picture", "gallery"], Component: FaImage },
  { id: "FaCamera", name: "Camera Capture", category: "Interface & Media", keywords: ["camera", "photo", "capture", "video"], Component: FaCamera },
  { id: "FaVideo", name: "Video Recording", category: "Interface & Media", keywords: ["video", "record", "movie", "film"], Component: FaVideo },
  { id: "FaPlay", name: "Play Arrow", category: "Interface & Media", keywords: ["play", "start", "video", "audio"], Component: FaPlay },
  { id: "FaCirclePlay", name: "Play Button Circle", category: "Interface & Media", keywords: ["play", "circle", "button", "video"], Component: FaCirclePlay },
  { id: "FaVolumeHigh", name: "Volume Speaker", category: "Interface & Media", keywords: ["volume", "sound", "speaker", "audio"], Component: FaVolumeHigh },
  { id: "FaMusic", name: "Music Audio", category: "Interface & Media", keywords: ["music", "audio", "song", "melody"], Component: FaMusic },
  { id: "FaFileLines", name: "Document Page", category: "Interface & Media", keywords: ["file", "document", "text", "page", "note"], Component: FaFileLines },
  { id: "FaFolderOpen", name: "Folder Storage", category: "Interface & Media", keywords: ["folder", "directory", "archive", "storage"], Component: FaFolderOpen },
  { id: "FaTrash", name: "Trash Bin", category: "Interface & Media", keywords: ["trash", "delete", "remove", "bin"], Component: FaTrash },
  { id: "FaPen", name: "Edit Pen", category: "Interface & Media", keywords: ["pen", "edit", "write", "modify"], Component: FaPen },
  { id: "FaSun", name: "Sun Mode", category: "Interface & Media", keywords: ["sun", "day", "light", "bright"], Component: FaSun },
  { id: "FaMoon", name: "Moon Mode", category: "Interface & Media", keywords: ["moon", "night", "dark"], Component: FaMoon },
  { id: "FaCircleInfo", name: "Information Badge", category: "Interface & Media", keywords: ["info", "help", "details", "about"], Component: FaCircleInfo },
  { id: "FaCircleQuestion", name: "Help FAQ", category: "Interface & Media", keywords: ["question", "help", "faq", "support"], Component: FaCircleQuestion },
];

/**
 * Finds an icon in the catalog by exact id (case-insensitive) or by fuzzy matching.
 */
export function findIcon(idOrName?: string): IconItem | undefined {
  if (!idOrName) return undefined;
  const clean = idOrName.trim().toLowerCase();
  return (
    ICON_CATALOG.find((i) => i.id.toLowerCase() === clean) ||
    ICON_CATALOG.find((i) => i.name.toLowerCase() === clean)
  );
}

/**
 * Renders an icon component if found in catalog; otherwise renders string/emoji fallback.
 */
export function DynamicIcon({
  name,
  size = 18,
  className = "",
  color,
  style,
  fallback = "✦",
}: {
  name?: string;
  size?: number | string;
  className?: string;
  color?: string;
  style?: React.CSSProperties;
  fallback?: string;
}) {
  if (!name || name.trim() === "") {
    return <span className={className}>{fallback}</span>;
  }

  const iconDef = findIcon(name);
  if (iconDef) {
    const Comp = iconDef.Component;
    return <Comp size={size} className={className} color={color} style={style} />;
  }

  // Not in react-icons catalog: treat as custom text symbol or emoji (e.g. ✦, ⚡, ★, 🏢, in, gh)
  return (
    <span className={className} style={{ fontSize: typeof size === "number" ? `${size}px` : size, ...style }}>
      {name}
    </span>
  );
}

/**
 * Returns static SVG HTML string for standalone page export and /site/[slug] preview.
 */
export function renderIconToHtml(
  name?: string,
  options?: { size?: number; color?: string; className?: string; fallback?: string }
): string {
  if (!name || name.trim() === "") {
    return options?.fallback || "✦";
  }
  const iconDef = findIcon(name);
  if (iconDef) {
    try {
      const Comp = iconDef.Component;
      return renderToStaticMarkup(
        <Comp
          size={options?.size || 20}
          color={options?.color || "currentColor"}
          className={options?.className}
        />
      );
    } catch {
      return name;
    }
  }
  return name;
}
