"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  GripVertical,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Menu,
  Monitor,
  MousePointer2,
  Play,
  Plus,
  Redo2,
  Save,
  Search,
  Settings2,
  Smartphone,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Video,
  Columns3,
  X,
  Sparkles,
  ChevronDown,
  FileText,
  Edit2,
  RotateCcw,
  Table as TableIcon,
  Send,
  HelpCircle,
  CheckCircle2,
  PanelBottom,
  PanelTop,
} from "lucide-react";
import {
  Block,
  WebsitePage,
  WebsiteSettings,
  defaultSettings,
  defaultPages,
  stockImages,
  stockVideos,
  stockHeroBgImages,
  stockHeroBgVideos,
  getBlockBackgroundStyle,
  getStoredSettings,
  getStoredPages,
  saveStoredSettings,
  saveStoredPages,
  generatePageHtml,
  createDefaultFooter,
  createDefaultNavbar,
  NavItem,
} from "@/lib/siteData";
import IconPickerModal from "@/components/IconPickerModal";
import { DynamicIcon, findIcon } from "@/lib/iconRegistry";

const widgets = [
  { type: "Navbar", label: "Navigation Bar", icon: PanelTop, desc: "Brand logo, nav links & CTA button" },
  { type: "Hero", label: "Hero Banner", icon: LayoutTemplate, desc: "Large headline, text & action button" },
  { type: "Heading", label: "Heading Block", icon: Type, desc: "Section title and description" },
  { type: "Text", label: "Rich Text", icon: AlignCenter, desc: "Paragraph content and body copy" },
  { type: "Image", label: "Image Showcase", icon: ImageIcon, desc: "Photo with Left, Right or Center layout" },
  { type: "Video", label: "Video Player", icon: Video, desc: "Video with Left, Right or Center layout" },
  { type: "Table", label: "Data Table", icon: TableIcon, desc: "Custom table with rows, columns & headers" },
  { type: "Accordion", label: "Accordion / FAQ", icon: HelpCircle, desc: "Collapsible questions & expandable answers" },
  { type: "Form", label: "Contact / Lead Form", icon: Send, desc: "Interactive form with customizable fields" },
  { type: "Icons", label: "Icon Features Grid", icon: Sparkles, desc: "Feature cards with icons & descriptions" },
  { type: "Button", label: "Call to Action", icon: MousePointer2, desc: "Prominent conversion button" },
  { type: "Columns", label: "3 Columns", icon: Columns3, desc: "Three-column grid layout" },
  { type: "Features", label: "Feature Cards", icon: Layers, desc: "Highlight services or key benefits" },
  { type: "Footer", label: "Site Footer", icon: PanelBottom, desc: "Brand info, multi-column links & socials" },
];

function DraggableWidget({
  item,
  onAdd,
}: {
  item: typeof widgets[number];
  onAdd: (type: string) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `widget-${item.type}`,
    data: { type: "new", blockType: item.type },
  });
  const Icon = item.icon;

  return (
    <div
      ref={setNodeRef}
      className={`group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition hover:border-indigo-400 hover:shadow-sm ${
        isDragging ? "opacity-30 border-dashed border-indigo-400" : ""
      }`}
    >
      <div
        {...listeners}
        {...attributes}
        suppressHydrationWarning
        style={{ touchAction: "none" }}
        className="cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white shadow-2xs shrink-0">
            <Icon size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <b className="text-xs font-bold text-slate-800 tracking-tight block truncate">{item.label}</b>
            <span className="text-[10px] text-indigo-500 font-semibold flex items-center gap-1">
              <GripVertical size={11} /> Drag to canvas
            </span>
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400 line-clamp-1">{item.desc}</p>
      </div>

      <button
        onClick={() => onAdd(item.type)}
        type="button"
        title={`Add ${item.label}`}
        className="mt-3 flex items-center justify-center gap-1 rounded-xl bg-slate-50 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-indigo-600 hover:text-white active:scale-95"
      >
        <Plus size={13} /> Add to page
      </button>
    </div>
  );
}

function SortableBlock({
  block,
  index,
  total,
  selected,
  device,
  onSelect,
  onDelete,
  onDuplicate,
  onMoveUp,
  onMoveDown,
}: {
  block: Block;
  index: number;
  total: number;
  selected: boolean;
  device?: "Desktop" | "Tablet" | "Mobile";
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const isMobile = device === "Mobile";

  return (
    <div
      id={`canvas-block-${block.id}`}
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : 1,
      }}
      onClick={onSelect}
      className={`group relative cursor-pointer border-2 transition-all ${
        selected
          ? "border-indigo-600 ring-4 ring-indigo-500/15"
          : "border-transparent hover:border-indigo-300"
      }`}
    >
      {/* Prominent Section Drag & Reorder Toolbar */}
      <div className="absolute left-2 sm:left-3 top-2 sm:top-3 z-30 flex items-center gap-1 sm:gap-1.5 opacity-90 transition group-hover:opacity-100 max-w-[calc(100%-80px)]">
        {/* Large, Clear Drag Grip Handle */}
        <div
          {...attributes}
          {...listeners}
          suppressHydrationWarning
          style={{ touchAction: "none" }}
          className="flex items-center gap-1 sm:gap-1.5 cursor-grab active:cursor-grabbing rounded-xl bg-slate-900/95 px-2 sm:px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md hover:bg-indigo-700 transition select-none shrink-0"
          title="Drag up or down to change position"
        >
          <GripVertical size={14} className="text-indigo-300" />
          <span className={isMobile ? "hidden" : "hidden sm:inline"}>Drag</span>
          <span className="rounded-md bg-white/20 px-1.5 py-0.2 text-[10px] font-mono">#{index + 1}</span>
        </div>

        {/* Instant Up / Down Reorder Buttons */}
        <div className="flex items-center rounded-xl bg-slate-900/90 p-0.5 shadow-lg backdrop-blur-md shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMoveUp();
            }}
            disabled={index === 0}
            className="rounded-lg p-1.5 text-white hover:bg-indigo-600 disabled:opacity-25 disabled:hover:bg-transparent transition"
            title="Move section UP"
          >
            <ArrowUp size={13} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMoveDown();
            }}
            disabled={index === total - 1}
            className="rounded-lg p-1.5 text-white hover:bg-indigo-600 disabled:opacity-25 disabled:hover:bg-transparent transition"
            title="Move section DOWN"
          >
            <ArrowDown size={13} />
          </button>
        </div>

        {selected && (
          <span className="hidden md:inline-flex rounded-xl bg-indigo-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm uppercase tracking-wider shrink-0">
            Active
          </span>
        )}
      </div>

      <div className={`absolute right-2 sm:right-3 top-2 sm:top-3 z-30 items-center gap-1 ${
        selected ? "flex" : "hidden group-hover:flex"
      }`}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="rounded-xl bg-white p-1.5 sm:p-2 text-slate-700 shadow-md hover:bg-slate-50 transition"
          title="Duplicate section"
        >
          <Copy size={13} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="rounded-xl bg-white p-1.5 sm:p-2 text-rose-600 shadow-md hover:bg-rose-50 transition"
          title="Delete section"
        >
          <Trash2 size={13} />
        </button>
      </div>

      <BlockPreview block={block} device={device} />
    </div>
  );
}

function SidebarSortableSection({
  block,
  index,
  total,
  selected,
  onSelect,
  onMoveUp,
  onMoveDown,
  onDelete,
}: {
  block: Block;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `sidebar-${block.id}`,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : 1,
      }}
      onClick={onSelect}
      className={`group flex items-center justify-between rounded-2xl border p-2.5 transition cursor-pointer ${
        selected
          ? "border-indigo-600 bg-indigo-50/70 shadow-xs ring-2 ring-indigo-500/20"
          : "border-slate-200/90 bg-white hover:border-indigo-300 hover:shadow-2xs"
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div
          {...attributes}
          {...listeners}
          suppressHydrationWarning
          style={{ touchAction: "none" }}
          className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100/50 rounded-lg transition"
          title="Drag up or down to reorder"
        >
          <GripVertical size={16} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[10px] font-extrabold text-indigo-600 bg-indigo-100/60 px-1.5 py-0.5 rounded-md">
              #{index + 1}
            </span>
            <span className="text-xs font-bold text-slate-800 truncate">{block.type}</span>
          </div>
          <p className="text-[11px] text-slate-400 truncate mt-0.5">{block.title}</p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0 ml-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMoveUp();
          }}
          disabled={index === 0}
          className="rounded-lg p-1 text-slate-500 hover:bg-indigo-100 hover:text-indigo-700 disabled:opacity-20 transition"
          title="Move up"
        >
          <ArrowUp size={13} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMoveDown();
          }}
          disabled={index === total - 1}
          className="rounded-lg p-1 text-slate-500 hover:bg-indigo-100 hover:text-indigo-700 disabled:opacity-20 transition"
          title="Move down"
        >
          <ArrowDown size={13} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
          title="Remove section"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function BlockPreview({
  block,
  device = "Desktop",
}: {
  block: Block;
  device?: "Desktop" | "Tablet" | "Mobile";
}) {
  const isMobile = device === "Mobile";
  const isTablet = device === "Tablet";

  const isLeft = block.align === "left";
  const isRight = block.align === "right";

  const alignClass = isLeft
    ? "text-left"
    : isRight
    ? "text-right"
    : "text-center";

  const pMargin = isLeft
    ? "mr-auto ml-0 text-left"
    : isRight
    ? "ml-auto mr-0 text-right"
    : "mx-auto text-center";

  const btnJustify = isLeft
    ? "justify-start"
    : isRight
    ? "justify-end"
    : "justify-center";

  const style = {
    background: getBlockBackgroundStyle(block),
    color: block.color,
    padding: isMobile
      ? `${Math.min(block.padding, 44)}px 16px`
      : isTablet
      ? `${Math.min(block.padding, 60)}px 24px`
      : `${block.padding}px 32px`,
  };

  const [navMobileOpen, setNavMobileOpen] = useState(false);

  if (block.type === "Navbar") {
    const links = block.navbarLinks && block.navbarLinks.length > 0 ? block.navbarLinks : [];
    const isLogoVisible = block.navbarShowLogo !== false;
    const logoType = block.navbarLogoType || "icon";

    return (
      <div
        style={{
          background: block.background || "#ffffff",
          color: block.color || "#0f172a",
          padding: isMobile ? "12px 16px" : `${block.padding || 16}px 24px`,
        }}
        className={`w-full border-b border-slate-200/80 transition-all ${
          block.navbarSticky !== false ? "sticky top-0 z-40" : "relative"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Brand & Logo */}
          <div className="flex items-center gap-2.5 min-w-0">
            {isLogoVisible && (
              logoType === "image" && block.navbarLogoUrl ? (
                <img
                  src={block.navbarLogoUrl}
                  alt="Logo"
                  className="h-7 w-7 object-contain rounded-lg shrink-0"
                />
              ) : (
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-white font-extrabold text-[12px] shrink-0 shadow-2xs">
                  <DynamicIcon name={block.navbarLogoIcon || "✦"} size={14} />
                </span>
              )
            )}
            <span className="font-extrabold tracking-tight truncate text-xs sm:text-sm">
              {block.title || "Studio Apex"}
            </span>
          </div>

          {/* Desktop & Tablet Navigation */}
          {!isMobile ? (
            <div className="flex items-center gap-1 sm:gap-2">
              <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto py-0.5">
                {links.map((link, idx) => (
                  <span
                    key={link.id || idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold hover:bg-black/5 transition whitespace-nowrap cursor-pointer opacity-85 hover:opacity-100"
                  >
                    {link.label}
                  </span>
                ))}
              </div>
              {block.navbarShowCta !== false && block.buttonText && (
                <span className="ml-2 inline-flex items-center rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-500 transition cursor-pointer shrink-0">
                  {block.buttonText}
                </span>
              )}
            </div>
          ) : (
            /* Mobile View: Right Hamburger Button */
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setNavMobileOpen(!navMobileOpen);
              }}
              className="flex items-center justify-center h-8 w-8 rounded-xl border border-slate-200/80 bg-white/80 hover:bg-white text-current transition active:scale-95 shrink-0"
              title="Toggle Navigation Menu"
            >
              {navMobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          )}
        </div>

        {/* Mobile Dropdown Drawer (Absolute positioning from navbar bottom, z-index 50) */}
        {isMobile && navMobileOpen && (
          <>
            <div
              className="fixed inset-0 z-40 bg-slate-900/10 backdrop-blur-[0.5px]"
              onClick={(e) => {
                e.stopPropagation();
                setNavMobileOpen(false);
              }}
            />
            <div
              style={{ background: block.background || "#ffffff", color: block.color || "#0f172a" }}
              className="absolute top-full left-0 right-0 z-50 border-t border-slate-200/60 border-b border-slate-200/90 p-3.5 space-y-1 shadow-2xl animate-in slide-in-from-top-2 duration-150"
            >
              <div className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider opacity-60">
                Navigation Menu
              </div>
              {links.map((link, idx) => (
                <div
                  key={link.id || idx}
                  className="flex w-full items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition hover:bg-black/5"
                >
                  <span>{link.label}</span>
                  <span className="text-[10px] font-mono opacity-50">{link.url}</span>
                </div>
              ))}
              {block.navbarShowCta !== false && block.buttonText && (
                <div className="pt-2 mt-1 border-t border-slate-200/60">
                  <span className="block text-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs">
                    {block.buttonText}
                  </span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  if (block.type === "Hero") {
    const heroAlignClass = isLeft
      ? "text-left items-start"
      : isRight
      ? "text-right items-end"
      : "text-center items-center";

    const heroTextWrapClass = isMobile
      ? "w-full max-w-full text-balance"
      : isLeft
      ? "mr-auto ml-0 text-left"
      : isRight
      ? "ml-auto mr-0 text-right"
      : "mx-auto text-center";

    const hasBgMedia =
      (block.heroBgType === "image" && block.heroBgImageUrl) ||
      (block.heroBgType === "video" && block.heroBgVideoUrl);

    // Supporting inline media beside or below text
    let inlineMediaEl: React.ReactNode = null;
    if (block.heroMediaType === "image" && (block.imageUrl || stockImages[0].url)) {
      const isSquare = block.heroMediaShape === "square";
      inlineMediaEl = (
        <div
          className={`w-full overflow-hidden rounded-3xl shadow-2xl border border-white/10 ${
            isSquare ? "aspect-square max-w-[420px] mx-auto" : "aspect-video max-w-2xl mx-auto"
          }`}
        >
          <img
            src={block.imageUrl || stockImages[0].url}
            alt={block.title}
            className="w-full h-full object-cover block"
          />
        </div>
      );
    } else if (block.heroMediaType === "video" && (block.videoUrl || stockVideos[0].url)) {
      const isSquare = block.heroMediaShape === "square";
      inlineMediaEl = (
        <div
          className={`w-full overflow-hidden rounded-3xl shadow-2xl border border-white/10 ${
            isSquare ? "aspect-square max-w-[420px] mx-auto" : "aspect-video max-w-2xl mx-auto"
          }`}
        >
          <iframe
            src={block.videoUrl || stockVideos[0].url}
            title={block.title}
            className="w-full h-full border-0 pointer-events-none block"
            allow="accelerometer; autoplay; encrypted-media"
          />
        </div>
      );
    }

    const textContentEl = (
      <div className={`w-full ${isMobile ? "max-w-full" : "max-w-full sm:max-w-[85%] md:max-w-[64%]"} ${heroTextWrapClass}`}>
        <h1
          style={{
            fontSize: isMobile
              ? `clamp(1.65rem, 5.5vw, ${Math.min(block.fontSize || 48, 34)}px)`
              : `clamp(2rem, 5vw, ${block.fontSize || 48}px)`
          }}
          className="font-black leading-[1.12] tracking-tight text-balance"
        >
          {block.title}
        </h1>
        {block.text && (
          <p
            className={`mt-4 ${isMobile ? "text-sm sm:text-base leading-relaxed" : "text-base sm:text-lg md:text-xl leading-relaxed"} opacity-90 font-normal text-pretty ${heroTextWrapClass}`}
          >
            {block.text}
          </p>
        )}
        {block.buttonText && (
          <div className={`mt-6 sm:mt-8 flex ${btnJustify}`}>
            <span
              className={`inline-block rounded-2xl bg-indigo-600 hover:bg-indigo-500 ${
                isMobile ? "px-6 py-3 text-xs w-full text-center" : "px-8 py-4 text-sm"
              } font-bold text-white shadow-xl shadow-indigo-600/35 transition cursor-default`}
            >
              {block.buttonText}
            </span>
          </div>
        )}
      </div>
    );

    return (
      <div
        style={style}
        className="relative overflow-hidden min-h-[340px] sm:min-h-[460px] flex flex-col justify-center"
      >
        {/* Background Image */}
        {block.heroBgType === "image" && block.heroBgImageUrl && (
          <img
            src={block.heroBgImageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />
        )}

        {/* Background Video */}
        {block.heroBgType === "video" && block.heroBgVideoUrl && (
          block.heroBgVideoUrl.includes(".mp4") || block.heroBgVideoUrl.includes(".webm") ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover pointer-events-none"
              src={block.heroBgVideoUrl}
            />
          ) : (
            <div className="absolute inset-0 h-full w-full overflow-hidden pointer-events-none">
              <iframe
                src={block.heroBgVideoUrl}
                className="w-full h-full object-cover border-0 scale-125"
                title="Hero Background Video"
                allow="autoplay; muted"
              />
            </div>
          )
        )}

        {/* Overlay Darkening & Blur for Background Media */}
        {hasBgMedia && (
          <div
            style={{
              backgroundColor: `rgba(0, 0, 0, ${(block.heroBgOverlayOpacity ?? 50) / 100})`,
              backdropFilter: block.heroBgBlur ? "blur(4px)" : undefined,
            }}
            className="absolute inset-0 pointer-events-none"
          />
        )}

        {/* Hero Content Container */}
        <div className={`relative z-10 w-full max-w-7xl mx-auto ${isMobile ? "px-2" : "px-4 sm:px-6"}`}>
          {inlineMediaEl && block.heroMediaPosition !== "bottom" ? (
            <div className={`grid ${isMobile ? "grid-cols-1 gap-6" : "grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14"} items-center`}>
              {block.heroMediaPosition === "left" && <div className="w-full">{inlineMediaEl}</div>}
              <div className="w-full">{textContentEl}</div>
              {block.heroMediaPosition !== "left" && <div className="w-full">{inlineMediaEl}</div>}
            </div>
          ) : (
            <div className={`w-full flex flex-col ${heroAlignClass}`}>
              {textContentEl}
              {inlineMediaEl && (
                <div className="w-full mt-8 sm:mt-10 max-w-3xl mx-auto">{inlineMediaEl}</div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (block.type === "Image") {
    const pos = block.mediaPosition || "center";
    const isSquare = block.mediaShape === "square";
    const textAlignment = pos === "center" ? "center" : (block.align || "left");
    const tAlignClass =
      textAlignment === "left"
        ? "text-left"
        : textAlignment === "right"
        ? "text-right"
        : "text-center";

    const imageShapeClass =
      pos === "center"
        ? isSquare
          ? "aspect-square max-w-[420px] w-full mx-auto"
          : "aspect-video max-w-3xl w-full mx-auto"
        : isSquare
        ? "aspect-square w-full"
        : "w-full max-h-[460px]";

    const imageEl = (
      <div className="w-full">
        {block.imageUrl ? (
          <div className={`w-full overflow-hidden rounded-3xl shadow-xl border border-black/10 ${imageShapeClass}`}>
            <img
              src={block.imageUrl}
              alt={block.title}
              className="w-full h-full object-cover block"
            />
          </div>
        ) : (
          <div className="p-8 sm:p-12 border-2 border-dashed border-slate-300 rounded-3xl text-center w-full">
            <ImageIcon className="mx-auto text-slate-400 mb-2" size={36} />
            <b className="text-sm text-slate-700">No image set</b>
            <p className="text-xs text-slate-400 mt-1">Select this block to enter image URL or pick preset</p>
          </div>
        )}
        {block.caption && (
          <p className="mt-2.5 text-center text-xs opacity-70 italic font-medium">
            {block.caption}
          </p>
        )}
      </div>
    );

    const textEl = (
      <div className={tAlignClass}>
        <h2
          style={{ fontSize: isMobile ? Math.min(block.fontSize || 30, 24) : block.fontSize }}
          className="font-extrabold tracking-tight mb-3 leading-tight"
        >
          {block.title}
        </h2>
        {block.text && (
          <p className={`text-sm sm:text-base opacity-85 leading-relaxed ${textAlignment === "center" ? "max-w-2xl mx-auto" : ""}`}>
            {block.text}
          </p>
        )}
        {block.buttonText && (
          <div className="mt-5">
            <span className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-indigo-600/30">
              {block.buttonText}
            </span>
          </div>
        )}
      </div>
    );

    if (pos === "left") {
      return (
        <div style={style}>
          <div className={`max-w-6xl mx-auto grid ${isMobile ? "grid-cols-1 gap-6" : "grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12"} items-center`}>
            <div className="w-full">{imageEl}</div>
            <div className="w-full">{textEl}</div>
          </div>
        </div>
      );
    }

    if (pos === "right") {
      return (
        <div style={style}>
          <div className={`max-w-6xl mx-auto grid ${isMobile ? "grid-cols-1 gap-6" : "grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12"} items-center`}>
            <div className={`w-full ${isMobile ? "order-2" : "order-2 md:order-1"}`}>{textEl}</div>
            <div className={`w-full ${isMobile ? "order-1" : "order-1 md:order-2"}`}>{imageEl}</div>
          </div>
        </div>
      );
    }

    // Center Layout: Image Title is ABOVE the image, and Description is BELOW the image
    return (
      <div style={style} className="text-center flex flex-col items-center justify-center">
        <div className="max-w-4xl w-full mx-auto flex flex-col items-center">
          {/* 1. Image Title ABOVE the image */}
          <div className="text-center max-w-3xl mx-auto mb-5 sm:mb-6">
            <h2
              style={{ fontSize: isMobile ? Math.min(block.fontSize || 30, 24) : block.fontSize }}
              className="font-extrabold tracking-tight leading-tight"
            >
              {block.title}
            </h2>
          </div>

          {/* 2. Image in the middle */}
          <div className="w-full mb-5 sm:mb-6 flex justify-center">{imageEl}</div>

          {/* 3. Description BELOW the image */}
          {(block.text || block.buttonText) && (
            <div className="text-center max-w-2xl mx-auto">
              {block.text && (
                <p className="text-sm sm:text-base opacity-85 leading-relaxed">
                  {block.text}
                </p>
              )}
              {block.buttonText && (
                <div className="mt-5">
                  <span className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-indigo-600/30">
                    {block.buttonText}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (block.type === "Video") {
    const pos = block.mediaPosition || "center";
    const isSquare = block.mediaShape === "square";
    const textAlignment = pos === "center" ? "center" : (block.align || "left");
    const tAlignClass =
      textAlignment === "left"
        ? "text-left"
        : textAlignment === "right"
        ? "text-right"
        : "text-center";

    const videoShapeClass =
      pos === "center"
        ? isSquare
          ? "aspect-square max-w-[420px] w-full mx-auto"
          : "aspect-video max-w-3xl w-full mx-auto"
        : isSquare
        ? "aspect-square w-full"
        : "aspect-video w-full";

    const videoEl = (
      <div className="w-full">
        {block.videoUrl ? (
          <div className={`w-full overflow-hidden rounded-3xl shadow-xl border border-black/10 ${videoShapeClass}`}>
            <iframe
              src={block.videoUrl}
              title={block.title}
              className="w-full h-full border-0 pointer-events-none block"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="p-8 sm:p-12 border-2 border-dashed border-slate-300 rounded-3xl text-center w-full">
            <Play className="mx-auto text-slate-400 mb-2" size={36} />
            <b className="text-sm text-slate-700">No video URL set</b>
            <p className="text-xs text-slate-400 mt-1">Select this block to enter YouTube / Vimeo embed URL</p>
          </div>
        )}
        {block.caption && (
          <p className="mt-2.5 text-center text-xs opacity-70 italic font-medium">
            {block.caption}
          </p>
        )}
      </div>
    );

    const textEl = (
      <div className={tAlignClass}>
        <h2
          style={{ fontSize: isMobile ? Math.min(block.fontSize || 30, 24) : block.fontSize }}
          className="font-extrabold tracking-tight mb-3 leading-tight"
        >
          {block.title}
        </h2>
        {block.text && (
          <p className={`text-sm sm:text-base opacity-85 leading-relaxed ${textAlignment === "center" ? "max-w-2xl mx-auto" : ""}`}>
            {block.text}
          </p>
        )}
        {block.buttonText && (
          <div className="mt-5">
            <span className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-indigo-600/30">
              {block.buttonText}
            </span>
          </div>
        )}
      </div>
    );

    if (pos === "left") {
      return (
        <div style={style}>
          <div className={`max-w-6xl mx-auto grid ${isMobile ? "grid-cols-1 gap-6" : "grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12"} items-center`}>
            <div className="w-full">{videoEl}</div>
            <div className="w-full">{textEl}</div>
          </div>
        </div>
      );
    }

    if (pos === "right") {
      return (
        <div style={style}>
          <div className={`max-w-6xl mx-auto grid ${isMobile ? "grid-cols-1 gap-6" : "grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12"} items-center`}>
            <div className={`w-full ${isMobile ? "order-2" : "order-2 md:order-1"}`}>{textEl}</div>
            <div className={`w-full ${isMobile ? "order-1" : "order-1 md:order-2"}`}>{videoEl}</div>
          </div>
        </div>
      );
    }

    // Center Layout: Video Title is ABOVE the video, and Description is BELOW the video
    return (
      <div style={style} className="text-center flex flex-col items-center justify-center">
        <div className="max-w-4xl w-full mx-auto flex flex-col items-center">
          {/* 1. Video Title ABOVE the video */}
          <div className="text-center max-w-3xl mx-auto mb-5 sm:mb-6">
            <h2
              style={{ fontSize: isMobile ? Math.min(block.fontSize || 30, 24) : block.fontSize }}
              className="font-extrabold tracking-tight leading-tight"
            >
              {block.title}
            </h2>
          </div>

          {/* 2. Video in the middle */}
          <div className="w-full mb-5 sm:mb-6 flex justify-center">{videoEl}</div>

          {/* 3. Description BELOW the video */}
          {(block.text || block.buttonText) && (
            <div className="text-center max-w-2xl mx-auto">
              {block.text && (
                <p className="text-sm sm:text-base opacity-85 leading-relaxed">
                  {block.text}
                </p>
              )}
              {block.buttonText && (
                <div className="mt-5">
                  <span className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-indigo-600/30">
                    {block.buttonText}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (block.type === "Button") {
    return (
      <div style={style} className={alignClass}>
        <h2
          style={{ fontSize: isMobile ? Math.min(block.fontSize || 32, 24) : block.fontSize }}
          className="font-extrabold tracking-tight"
        >
          {block.title}
        </h2>
        {block.text && <p className={`mt-3 text-sm opacity-80 max-w-xl ${pMargin}`}>{block.text}</p>}
        <div className={`mt-6 flex ${btnJustify}`}>
          <span
            className={`inline-block rounded-2xl bg-amber-400 ${
              isMobile ? "px-6 py-3 text-xs w-full text-center" : "px-7 py-3.5 text-sm"
            } font-bold text-slate-900 shadow-md`}
          >
            {block.buttonText || "Call to action"}
          </span>
        </div>
      </div>
    );
  }

  if (block.type === "Columns" || block.type === "Features") {
    return (
      <div style={style} className={alignClass}>
        <h2
          style={{ fontSize: isMobile ? Math.min(block.fontSize || 32, 24) : block.fontSize }}
          className="font-extrabold tracking-tight"
        >
          {block.title}
        </h2>
        {block.text && <p className={`mt-3 text-sm opacity-80 max-w-xl ${pMargin}`}>{block.text}</p>}
        <div className={`mt-8 sm:mt-10 grid ${isMobile ? "grid-cols-1 gap-3.5" : isTablet ? "grid-cols-3 gap-4" : "grid-cols-1 sm:grid-cols-3 gap-5"} text-left`}>
          {[
            { t: "Strategy & Vision", d: "Clear direction focused on genuine business outcomes." },
            { t: "Design Craft", d: "Meticulous visual execution across all screen sizes." },
            { t: "Live Publishing", d: "Instantly update text and media with one-click live deployment." },
          ].map((col, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-black/10 bg-black/5 p-4 sm:p-6 backdrop-blur-xs shadow-2xs"
            >
              <b className="block text-sm font-bold text-slate-900">{col.t}</b>
              <p className="mt-1 text-xs opacity-75 leading-relaxed">{col.d}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (block.type === "Table") {
    const headers = block.tableHeaders || [];
    const rows = block.tableRows || [];
    const isStriped = block.tableStyle === "striped";
    const isBordered = block.tableStyle === "bordered";

    return (
      <div style={style} className={alignClass}>
        <div className="max-w-5xl mx-auto w-full">
          <h2
            style={{ fontSize: isMobile ? Math.min(block.fontSize || 30, 24) : block.fontSize }}
            className="font-extrabold tracking-tight mb-2 leading-tight"
          >
            {block.title}
          </h2>
          {block.text && (
            <p className="mx-auto max-w-2xl text-sm sm:text-base opacity-85 leading-relaxed mb-6 sm:mb-8">
              {block.text}
            </p>
          )}

          <div className="overflow-x-auto w-full max-w-full rounded-2xl border border-slate-200/90 bg-white shadow-xl">
            <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[340px]">
              {headers.length > 0 && (
                <thead>
                  <tr className={isStriped ? "bg-slate-100/90 text-slate-800" : "bg-slate-50 text-slate-700"}>
                    {headers.map((h, i) => (
                      <th
                        key={i}
                        className="px-3 sm:px-6 py-2.5 sm:py-3.5 font-extrabold border-b-2 border-slate-200 tracking-tight"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={`transition ${
                      isStriped && rIdx % 2 === 1 ? "bg-slate-50/70" : "bg-white"
                    } hover:bg-indigo-50/30`}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3 sm:px-6 py-2.5 sm:py-3 text-slate-700 font-medium ${
                          isBordered ? "border border-slate-200/80" : ""
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (block.type === "Accordion") {
    const items = block.accordionItems || [];

    return (
      <div style={style} className={alignClass}>
        <div className="max-w-3xl mx-auto w-full">
          <h2
            style={{ fontSize: isMobile ? Math.min(block.fontSize || 30, 24) : block.fontSize }}
            className="font-extrabold tracking-tight mb-2 leading-tight"
          >
            {block.title}
          </h2>
          {block.text && (
            <p className="mx-auto max-w-2xl text-sm sm:text-base opacity-85 leading-relaxed mb-6 sm:mb-8">
              {block.text}
            </p>
          )}

          <div className="space-y-3 text-left">
            {items.map((item, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden transition"
              >
                <summary className="flex cursor-pointer items-center justify-between p-3.5 sm:p-5 font-bold text-slate-900 list-none select-none hover:bg-slate-50/80 transition">
                  <span className="text-xs sm:text-base pr-4">{item.title}</span>
                  <span className="grid h-6 w-6 sm:h-7 sm:w-7 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 transition group-open:rotate-180">
                    <ChevronDown size={15} />
                  </span>
                </summary>
                <div className="border-t border-slate-100 px-4 sm:px-5 pb-4 sm:pb-5 pt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.content}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (block.type === "Form") {
    const fields = block.formFields || [];

    return (
      <div style={style} className={alignClass}>
        <div className="max-w-xl mx-auto w-full">
          <h2
            style={{ fontSize: isMobile ? Math.min(block.fontSize || 30, 24) : block.fontSize }}
            className="font-extrabold tracking-tight mb-2 leading-tight"
          >
            {block.title}
          </h2>
          {block.text && (
            <p className="mx-auto max-w-lg text-sm opacity-85 leading-relaxed mb-6 sm:mb-7">
              {block.text}
            </p>
          )}

          <div className="rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-8 shadow-2xl text-left">
            <div className="space-y-4">
              {fields.map((f, i) => (
                <div key={f.id || i}>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {f.label}
                    {f.required && <span className="text-rose-500 ml-1">*</span>}
                  </label>
                  {f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      disabled
                      placeholder={f.placeholder}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700 outline-none cursor-default"
                    />
                  ) : (
                    <input
                      type={f.type}
                      disabled
                      placeholder={f.placeholder}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700 outline-none cursor-default"
                    />
                  )}
                </div>
              ))}

              <button
                type="button"
                className="w-full rounded-2xl bg-indigo-600 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition mt-2"
              >
                {block.formSubmitText || "Send Message"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (block.type === "Icons") {
    const items = block.iconItems || [];
    const cols = block.iconColumns || 3;
    const colClass =
      cols === 2
        ? "sm:grid-cols-2"
        : cols === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

    return (
      <div style={style} className={alignClass}>
        <div className="max-w-6xl mx-auto w-full">
          <h2
            style={{ fontSize: isMobile ? Math.min(block.fontSize || 30, 24) : block.fontSize }}
            className="font-extrabold tracking-tight mb-2 leading-tight"
          >
            {block.title}
          </h2>
          {block.text && (
            <p className="mx-auto max-w-2xl text-sm sm:text-base opacity-85 leading-relaxed mb-6 sm:mb-10">
              {block.text}
            </p>
          )}

          <div className={`grid ${isMobile ? "grid-cols-1 gap-4" : isTablet ? "grid-cols-2 gap-4" : `grid-cols-1 ${colClass} gap-5 sm:gap-6`} text-left`}>
            {items.map((item, idx) => (
              <div
                key={idx}
                className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="grid h-10 w-10 sm:h-12 sm:w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 mb-3 sm:mb-4 shadow-2xs">
                  <DynamicIcon name={item.icon || "✦"} size={22} />
                </div>
                <h4 className="text-sm sm:text-base font-extrabold text-slate-900 mb-1.5 sm:mb-2 tracking-tight">
                  {item.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (block.type === "Footer") {
    const copyright =
      block.footerCopyright || `© ${new Date().getFullYear()} ${block.title || "Website"}. All rights reserved.`;
    const columns =
      block.footerColumns && block.footerColumns.length > 0
        ? block.footerColumns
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
      block.footerSocials && block.footerSocials.length > 0
        ? block.footerSocials
        : [
            { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
            { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
            { platform: "GitHub", url: "https://github.com", icon: "gh" },
            { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
          ];

    return (
      <div style={style} className="w-full border-t border-white/10">
        <div className="max-w-7xl mx-auto w-full">
          <div className={`grid ${isMobile ? "grid-cols-1 gap-8" : isTablet ? "grid-cols-2 gap-8" : "grid-cols-1 md:grid-cols-4 gap-8"} mb-8 sm:mb-12 text-left`}>
            <div className={isMobile ? "col-span-1" : isTablet ? "col-span-2" : "md:col-span-1"}>
              <div className="flex items-center gap-2.5 mb-3">
                {block.footerShowLogo !== false && (
                  block.footerLogoType === "image" && block.footerLogoUrl ? (
                    <img
                      src={block.footerLogoUrl}
                      alt="Brand Logo"
                      className="h-8 w-8 object-contain rounded-xl bg-white/10 p-0.5"
                    />
                  ) : (
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-600 text-white font-bold text-sm">
                      <DynamicIcon name={block.footerLogoIcon || "✦"} size={16} />
                    </span>
                  )
                )}
                <span className="text-base font-black tracking-tight">{block.title || "Studio Apex"}</span>
              </div>
              {block.text && (
                <p className="text-xs opacity-75 leading-relaxed mb-4 max-w-xs">{block.text}</p>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                {socials.map((s, i) => (
                  <a
                    key={i}
                    href={s.url || "#"}
                    onClick={(e) => e.preventDefault()}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-xs font-bold hover:bg-white/20 transition cursor-pointer"
                    title={`${s.platform || "Social"}: ${s.url || "#"}`}
                  >
                    <DynamicIcon name={s.icon || "✦"} size={15} />
                  </a>
                ))}
              </div>
            </div>

            {columns.map((c, idx) => (
              <div key={idx}>
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider opacity-90 mb-3.5">
                  {c.title}
                </h4>
                <ul className="space-y-2 text-xs opacity-75">
                  {c.links.map((link, lIdx) => (
                    <li key={lIdx} className="hover:opacity-100 transition cursor-pointer">
                      <a
                        href={link.url || "#"}
                        onClick={(e) => e.preventDefault()}
                        className="hover:underline hover:text-white transition"
                        title={link.url ? `Link: ${link.url}` : undefined}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs opacity-70 text-center sm:text-left">
            <p>{copyright}</p>
            <p>Designed with SiteCraft CMS</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={style} className={alignClass}>
      <h2
        style={{ fontSize: isMobile ? Math.min(block.fontSize || 32, 24) : block.fontSize }}
        className="font-extrabold tracking-tight leading-tight"
      >
        {block.title}
      </h2>
      {block.text && <p className={`mt-3 max-w-2xl text-sm opacity-85 leading-relaxed ${pMargin}`}>{block.text}</p>}
    </div>
  );
}

export default function Builder() {
  const dndId = useId();
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page") || "home";

  const [settings, setSettings] = useState<WebsiteSettings>(defaultSettings);
  const [pages, setPages] = useState<WebsitePage[]>(defaultPages);
  const [activeSlug, setActiveSlug] = useState(pageParam);
  const [selectedBlockId, setSelectedBlockId] = useState("");
  const [pageDropdownOpen, setPageDropdownOpen] = useState(false);
  const [addPageModalOpen, setAddPageModalOpen] = useState(false);
  const [newPageTitleInput, setNewPageTitleInput] = useState("");
  const [editingTitleModal, setEditingTitleModal] = useState(false);
  const [websiteTitleInput, setWebsiteTitleInput] = useState("");

  const [mode, setMode] = useState<"visual" | "code">("visual");
  const [device, setDevice] = useState<"Desktop" | "Tablet" | "Mobile">("Desktop");
  const [canvasMobileMenuOpen, setCanvasMobileMenuOpen] = useState(false);
  const [widgetSearch, setWidgetSearch] = useState("");
  const [activeMobileDrawer, setActiveMobileDrawer] = useState<"canvas" | "widgets" | "props">("canvas");
  const [sidebarTab, setSidebarTab] = useState<"elements" | "sections">("elements");
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [activeDragItem, setActiveDragItem] = useState<any>(null);
  const [fullPreviewModal, setFullPreviewModal] = useState(false);
  const [notice, setNotice] = useState("");
  const [mounted, setMounted] = useState(false);

  // Essential configuration modal before adding Table / Accordion / Form / Icons
  const [configModalType, setConfigModalType] = useState<string | null>(null);
  const [pendingInsertIndex, setPendingInsertIndex] = useState<number | null>(null);

  // Table Configuration State
  const [tableConfigTitle, setTableConfigTitle] = useState("Comparison & Specifications");
  const [tableConfigText, setTableConfigText] = useState("Detailed specifications and feature breakdown.");
  const [tableConfigCols, setTableConfigCols] = useState(3);
  const [tableConfigRows, setTableConfigRows] = useState(3);
  const [tableConfigHasHeader, setTableConfigHasHeader] = useState(true);
  const [tableConfigStyle, setTableConfigStyle] = useState<"clean" | "striped" | "bordered">("striped");

  // Accordion Configuration State
  const [accordionConfigTitle, setAccordionConfigTitle] = useState("Frequently Asked Questions");
  const [accordionConfigText, setAccordionConfigText] = useState("Find quick answers to common questions about our platform and services.");
  const [accordionConfigCount, setAccordionConfigCount] = useState(3);

  // Form Configuration State
  const [formConfigTitle, setFormConfigTitle] = useState("Get in Touch With Us");
  const [formConfigText, setFormConfigText] = useState("Have questions? Send us a message and our team will get back to you promptly.");
  const [formConfigPreset, setFormConfigPreset] = useState<"contact" | "newsletter" | "inquiry">("contact");
  const [formConfigButton, setFormConfigButton] = useState("Send Message");

  // Icons Configuration State
  const [iconsConfigTitle, setIconsConfigTitle] = useState("Key Advantages & Capabilities");
  const [iconsConfigText, setIconsConfigText] = useState("Engineered with modern digital standards to deliver performance and quality.");
  const [iconsConfigCount, setIconsConfigCount] = useState(3);
  const [iconsConfigCols, setIconsConfigCols] = useState<2 | 3 | 4>(3);

  // Searchable React Icons Picker State
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [iconPickerTarget, setIconPickerTarget] = useState<{
    type: "footerLogo" | "footerSocial" | "iconItem" | "navbarLogo";
    index?: number;
    currentVal?: string;
    title?: string;
  } | null>(null);

  // Dragging state for Navbar nav items in properties inspector
  const [draggingNavIdx, setDraggingNavIdx] = useState<number | null>(null);

  function openIconPicker(
    type: "footerLogo" | "footerSocial" | "iconItem" | "navbarLogo",
    index?: number,
    currentVal?: string,
    title?: string
  ) {
    setIconPickerTarget({ type, index, currentVal, title });
    setIconPickerOpen(true);
  }

  function handleIconPicked(iconId: string) {
    if (!iconPickerTarget || !current) return;

    if (iconPickerTarget.type === "navbarLogo") {
      updateCurrent("navbarLogoIcon", iconId);
    } else if (iconPickerTarget.type === "footerLogo") {
      updateCurrent("footerLogoIcon", iconId);
    } else if (
      iconPickerTarget.type === "footerSocial" &&
      typeof iconPickerTarget.index === "number"
    ) {
      const defaultSocials = [
        { platform: "Twitter / X", url: "https://twitter.com", icon: "FaXTwitter" },
        { platform: "LinkedIn", url: "https://linkedin.com", icon: "FaLinkedin" },
        { platform: "GitHub", url: "https://github.com", icon: "FaGithub" },
        { platform: "Instagram", url: "https://instagram.com", icon: "FaInstagram" },
      ];
      const next = [...(current.footerSocials || defaultSocials)];
      if (next[iconPickerTarget.index]) {
        next[iconPickerTarget.index] = {
          ...next[iconPickerTarget.index],
          icon: iconId,
        };
        updateCurrent("footerSocials", next);
      }
    } else if (
      iconPickerTarget.type === "iconItem" &&
      typeof iconPickerTarget.index === "number"
    ) {
      const next = [...(current.iconItems || [])];
      if (next[iconPickerTarget.index]) {
        next[iconPickerTarget.index] = {
          ...next[iconPickerTarget.index],
          icon: iconId,
        };
        updateCurrent("iconItems", next);
      }
    }
  }

  const [history, setHistory] = useState<Block[][]>([]);
  const [future, setFuture] = useState<Block[][]>([]);

  // Load settings & pages from stored state
  useEffect(() => {
    setMounted(true);
    const s = getStoredSettings();
    let p = getStoredPages();

    // Ensure pages have an editable Navbar block if they don't have one
    let modified = false;
    p = p.map((page) => {
      if (!page.sections.some((b) => b.type === "Navbar")) {
        modified = true;
        return {
          ...page,
          sections: [createDefaultNavbar(s.title, p), ...page.sections],
        };
      }
      return page;
    });
    if (modified) {
      saveStoredPages(p);
    }

    setSettings(s);
    setPages(p);
    setWebsiteTitleInput(s.title);

    const target = p.find((page) => page.slug === pageParam) || p[0] || defaultPages[0];
    if (target) {
      setActiveSlug(target.slug);
      if (target.sections && target.sections[0]) {
        setSelectedBlockId(target.sections[0].id);
      }
    }
  }, [pageParam]);

  const activePage = pages.find((p) => p.slug === activeSlug) || pages[0] || defaultPages[0];
  const blocks = activePage?.sections || [];
  const current = blocks.find((b) => b.id === selectedBlockId) || blocks[0];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    })
  );
  const { setNodeRef: isCanvasRef } = useDroppable({ id: "canvas" });

  const generatedHtml = useMemo(() => {
    if (!activePage) return "";
    return generatePageHtml(settings, activePage, pages);
  }, [settings, activePage, pages]);

  const [codeHtml, setCodeHtml] = useState(generatedHtml);

  useEffect(() => {
    setCodeHtml(generatedHtml);
  }, [generatedHtml]);

  function updatePageSections(nextBlocks: Block[]) {
    setHistory((h) => [...h, blocks].slice(-30));
    setFuture([]);

    const updatedPages = pages.map((p) =>
      p.slug === activeSlug
        ? { ...p, sections: nextBlocks, updatedAt: "Just now" }
        : p
    );
    setPages(updatedPages);
    saveStoredPages(updatedPages);
  }

  function requestAddBlock(type: string, targetIndex?: number) {
    if (type === "Table" || type === "Accordion" || type === "Form" || type === "Icons") {
      setConfigModalType(type);
      setPendingInsertIndex(targetIndex !== undefined ? targetIndex : null);
    } else {
      if (targetIndex !== undefined) {
        insertBlockAtIndex(type, targetIndex);
      } else {
        addBlock(type);
      }
    }
  }

  function finalizeInsertBlock(newBlock: Block) {
    if (pendingInsertIndex !== null && pendingInsertIndex >= 0) {
      const updated = [...blocks];
      updated.splice(pendingInsertIndex, 0, newBlock);
      updatePageSections(updated);
    } else {
      updatePageSections([...blocks, newBlock]);
    }
    setSelectedBlockId(newBlock.id);
    setConfigModalType(null);
    setPendingInsertIndex(null);
    setActiveMobileDrawer("props");
    setNotice(`Added ${newBlock.type} block to ${activePage.title}.`);
    setTimeout(() => setNotice(""), 2500);
  }

  function handleConfirmInsertTable() {
    const headers = tableConfigHasHeader
      ? Array.from({ length: tableConfigCols }, (_, i) => `Column ${i + 1}`)
      : [];
    const rows = Array.from({ length: tableConfigRows }, (_, r) =>
      Array.from({ length: tableConfigCols }, (_, c) =>
        c === 0 ? `Feature ${r + 1}` : c === 1 ? "Included" : "Available"
      )
    );

    const newBlock: Block = {
      id: `table-${Date.now()}`,
      type: "Table",
      title: tableConfigTitle.trim() || "Data Table",
      text: tableConfigText.trim(),
      tableHeaders: headers,
      tableRows: rows,
      tableStyle: tableConfigStyle,
      background: "#ffffff",
      color: "#0f172a",
      padding: 64,
      fontSize: 32,
      align: "center",
    };

    finalizeInsertBlock(newBlock);
  }

  function handleConfirmInsertAccordion() {
    const defaultFaqs = [
      {
        title: "How does your process work?",
        content:
          "We begin with a strategic discovery call to outline objectives, followed by rapid prototyping, feedback rounds, and final deployment.",
      },
      {
        title: "What is your typical turnaround timeline?",
        content:
          "Most projects launch within 2 to 4 weeks depending on the complexity, page count, and custom integrations required.",
      },
      {
        title: "Can I manage and update content myself?",
        content:
          "Yes! SiteCraft provides a full visual builder and dashboard where you can edit text, replace images, and publish changes in 1 click.",
      },
      {
        title: "Do you offer ongoing support after launch?",
        content:
          "Absolutely. We provide continuous maintenance, performance monitoring, and priority technical support.",
      },
      {
        title: "Is my website optimized for mobile devices?",
        content:
          "Every single layout and component is built from the ground up to be 100% fluid and responsive across desktop, tablet, and mobile screens.",
      },
    ];

    const items = Array.from({ length: accordionConfigCount }, (_, i) =>
      defaultFaqs[i % defaultFaqs.length]
    );

    const newBlock: Block = {
      id: `accordion-${Date.now()}`,
      type: "Accordion",
      title: accordionConfigTitle.trim() || "Frequently Asked Questions",
      text: accordionConfigText.trim(),
      accordionItems: items,
      background: "#f8fafc",
      color: "#0f172a",
      padding: 72,
      fontSize: 32,
      align: "center",
    };

    finalizeInsertBlock(newBlock);
  }

  function handleConfirmInsertForm() {
    let fields: {
      id: string;
      label: string;
      type: "text" | "email" | "tel" | "textarea" | "select";
      placeholder: string;
      required: boolean;
    }[] = [];
    if (formConfigPreset === "newsletter") {
      fields = [
        { id: "f-name", label: "Full Name", type: "text", placeholder: "e.g. Alex Morgan", required: true },
        { id: "f-email", label: "Email Address", type: "email", placeholder: "you@example.com", required: true },
      ];
    } else if (formConfigPreset === "inquiry") {
      fields = [
        { id: "f-name", label: "Your Name", type: "text", placeholder: "e.g. Alex Morgan", required: true },
        { id: "f-email", label: "Email Address", type: "email", placeholder: "you@example.com", required: true },
        { id: "f-phone", label: "Phone Number (Optional)", type: "tel", placeholder: "+1 (555) 000-0000", required: false },
        { id: "f-msg", label: "Project Details & Budget", type: "textarea", placeholder: "Tell us about your project requirements...", required: true },
      ];
    } else {
      fields = [
        { id: "f-name", label: "Full Name", type: "text", placeholder: "e.g. Alex Morgan", required: true },
        { id: "f-email", label: "Email Address", type: "email", placeholder: "you@example.com", required: true },
        { id: "f-subj", label: "Subject", type: "text", placeholder: "How can we help?", required: false },
        { id: "f-msg", label: "Your Message", type: "textarea", placeholder: "Write your message here...", required: true },
      ];
    }

    const newBlock: Block = {
      id: `form-${Date.now()}`,
      type: "Form",
      title: formConfigTitle.trim() || "Get in Touch",
      text: formConfigText.trim(),
      formFields: fields,
      formSubmitText: formConfigButton.trim() || "Send Message",
      formSuccessMessage: "Thank you! Your message has been sent successfully.",
      background: "#f8fafc",
      color: "#0f172a",
      padding: 72,
      fontSize: 32,
      align: "center",
    };

    finalizeInsertBlock(newBlock);
  }

  function handleConfirmInsertIcons() {
    const defaultIcons = [
      { icon: "⚡", title: "Lightning Fast", desc: "Optimized for speed and instant load times on every device." },
      { icon: "🛡️", title: "Bank-Grade Security", desc: "Built with secure standards and continuous protection." },
      { icon: "🚀", title: "Rapid Launch", desc: "From concept to live published URL in record time." },
      { icon: "💡", title: "Thoughtful Design", desc: "Every pixel crafted with intention and purpose." },
      { icon: "🎯", title: "Goal Oriented", desc: "Focused on high conversions and user engagement." },
      { icon: "💎", title: "Premium Quality", desc: "Engineered with highest standards and modern architecture." },
    ];

    const items = Array.from({ length: iconsConfigCount }, (_, i) =>
      defaultIcons[i % defaultIcons.length]
    );

    const newBlock: Block = {
      id: `icons-${Date.now()}`,
      type: "Icons",
      title: iconsConfigTitle.trim() || "Key Capabilities",
      text: iconsConfigText.trim(),
      iconItems: items,
      iconColumns: iconsConfigCols,
      background: "#ffffff",
      color: "#0f172a",
      padding: 72,
      fontSize: 32,
      align: "center",
    };

    finalizeInsertBlock(newBlock);
  }

  function addBlock(type: string) {
    if (type === "Navbar") {
      const newBlock = createDefaultNavbar(settings.title, pages);
      updatePageSections([newBlock, ...blocks]);
      setSelectedBlockId(newBlock.id);
      setActiveMobileDrawer("props");
      setNotice(`Added Navigation Bar to ${activePage.title}.`);
      setTimeout(() => setNotice(""), 2500);
      return;
    }

    const isHero = type === "Hero";
    const isFooter = type === "Footer";

    const newBlock: Block = {
      id: `${type.toLowerCase()}-${Date.now()}`,
      type,
      title: isHero ? "Your Hero Title" : isFooter ? settings.title : `${type} Section`,
      text: isHero
        ? "Craft websites that leave a lasting impression with refined typography, responsive design, and modern digital engineering."
        : isFooter
        ? settings.tagline || "Design, Strategy & Digital Innovation"
        : "Customize text, change images, and embed video content directly from Element Properties.",
      buttonText: isHero || type === "Button" ? "Explore Work" : undefined,
      buttonUrl: "#",
      imageUrl: type === "Image" ? stockImages[0].url : undefined,
      videoUrl: type === "Video" ? stockVideos[0].url : undefined,
      mediaPosition: type === "Image" || type === "Video" ? "center" : undefined,
      heroBgType: isHero ? "color" : undefined,
      useGradient: isHero,
      gradientFrom: isHero ? "#0c1222" : undefined,
      gradientTo: isHero ? "#1e1b4b" : undefined,
      gradientDirection: isHero ? "to-br" : undefined,
      heroBgOverlayOpacity: isHero ? 50 : undefined,
      footerShowLogo: isFooter ? true : undefined,
      footerLogoType: isFooter ? "icon" : undefined,
      footerLogoIcon: isFooter ? "✦" : undefined,
      footerCopyright: isFooter
        ? `© ${new Date().getFullYear()} ${settings.title}. All rights reserved.`
        : undefined,
      footerColumns: isFooter
        ? [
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
          ]
        : undefined,
      footerSocials: isFooter
        ? [
            { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
            { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
            { platform: "GitHub", url: "https://github.com", icon: "gh" },
            { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
          ]
        : undefined,
      background: isHero || isFooter ? "#0c1222" : "#ffffff",
      color: isHero || isFooter ? "#ffffff" : "#0f172a",
      padding: isHero ? 88 : isFooter ? 64 : 56,
      fontSize: isHero ? 48 : isFooter ? 24 : 30,
      align: "center",
    };
    updatePageSections([...blocks, newBlock]);
    setSelectedBlockId(newBlock.id);
    setActiveMobileDrawer("canvas");
    setNotice(`Added ${type} block to ${activePage.title}.`);
    setTimeout(() => setNotice(""), 2500);
  }

  function insertBlockAtIndex(type: string, index: number) {
    if (type === "Navbar") {
      const newBlock = createDefaultNavbar(settings.title, pages);
      const updated = [...blocks];
      updated.splice(index, 0, newBlock);
      updatePageSections(updated);
      setSelectedBlockId(newBlock.id);
      setActiveMobileDrawer("props");
      setNotice(`Inserted Navigation Bar at position ${index + 1}.`);
      setTimeout(() => setNotice(""), 2500);
      return;
    }

    const isHero = type === "Hero";
    const isFooter = type === "Footer";

    const newBlock: Block = {
      id: `${type.toLowerCase()}-${Date.now()}`,
      type,
      title: isHero ? "Your Hero Title" : isFooter ? settings.title : `${type} Section`,
      text: isHero
        ? "Craft websites that leave a lasting impression with refined typography, responsive design, and modern digital engineering."
        : isFooter
        ? settings.tagline || "Design, Strategy & Digital Innovation"
        : "Customize text, change images, and embed video content directly from Element Properties.",
      buttonText: isHero || type === "Button" ? "Explore Work" : undefined,
      buttonUrl: "#",
      imageUrl: type === "Image" ? stockImages[0].url : undefined,
      videoUrl: type === "Video" ? stockVideos[0].url : undefined,
      mediaPosition: type === "Image" || type === "Video" ? "center" : undefined,
      heroBgType: isHero ? "color" : undefined,
      useGradient: isHero,
      gradientFrom: isHero ? "#0c1222" : undefined,
      gradientTo: isHero ? "#1e1b4b" : undefined,
      gradientDirection: isHero ? "to-br" : undefined,
      heroBgOverlayOpacity: isHero ? 50 : undefined,
      footerShowLogo: isFooter ? true : undefined,
      footerLogoType: isFooter ? "icon" : undefined,
      footerLogoIcon: isFooter ? "✦" : undefined,
      footerCopyright: isFooter
        ? `© ${new Date().getFullYear()} ${settings.title}. All rights reserved.`
        : undefined,
      footerColumns: isFooter
        ? [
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
          ]
        : undefined,
      footerSocials: isFooter
        ? [
            { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
            { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
            { platform: "GitHub", url: "https://github.com", icon: "gh" },
            { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
          ]
        : undefined,
      background: isHero || isFooter ? "#0c1222" : "#ffffff",
      color: isHero || isFooter ? "#ffffff" : "#0f172a",
      padding: isHero ? 88 : isFooter ? 64 : 56,
      fontSize: isHero ? 48 : isFooter ? 24 : 30,
      align: "center",
    };
    const updated = [...blocks];
    updated.splice(index, 0, newBlock);
    updatePageSections(updated);
    setSelectedBlockId(newBlock.id);
    setActiveMobileDrawer("canvas");
    setNotice(`Inserted ${type} block at position ${index + 1}.`);
    setTimeout(() => setNotice(""), 2500);
  }

  function moveBlock(index: number, dir: "up" | "down") {
    if (dir === "up" && index > 0) {
      updatePageSections(arrayMove(blocks, index, index - 1));
      setNotice(`Moved '${blocks[index]?.title}' up.`);
      setTimeout(() => setNotice(""), 2000);
    } else if (dir === "down" && index < blocks.length - 1) {
      updatePageSections(arrayMove(blocks, index, index + 1));
      setNotice(`Moved '${blocks[index]?.title}' down.`);
      setTimeout(() => setNotice(""), 2000);
    }
  }

  function onDragStart(e: DragStartEvent) {
    setActiveDragId(String(e.active.id));
    setActiveDragItem(e.active.data.current);
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveDragId(null);
    setActiveDragItem(null);
    const { active, over } = e;
    if (!over) return;

    const data = active.data.current as any;
    if (data?.type === "new") {
      const overId = String(over.id).replace(/^sidebar-/, "");
      const overIndex = blocks.findIndex((b) => b.id === overId);
      if (overIndex !== -1) {
        requestAddBlock(data.blockType, overIndex);
      } else {
        requestAddBlock(data.blockType);
      }
      return;
    }

    const activeId = String(active.id).replace(/^sidebar-/, "");
    const overId = String(over.id).replace(/^sidebar-/, "");
    const oldIndex = blocks.findIndex((b) => b.id === activeId);
    const newIndex = blocks.findIndex((b) => b.id === overId);
    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      updatePageSections(arrayMove(blocks, oldIndex, newIndex));
      setNotice(`Moved '${blocks[oldIndex]?.title}' to position ${newIndex + 1}.`);
      setTimeout(() => setNotice(""), 2000);
    }
  }

  function onDragCancel() {
    setActiveDragId(null);
    setActiveDragItem(null);
  }

  function updateCurrent(keyOrUpdates: keyof Block | Partial<Block>, value?: any) {
    if (!current) return;
    const updates =
      typeof keyOrUpdates === "string" ? { [keyOrUpdates]: value } : keyOrUpdates;
    updatePageSections(
      blocks.map((b) => (b.id === current.id ? { ...b, ...updates } : b))
    );
  }

  function duplicateCurrent() {
    if (!current) return;
    const duplicated: Block = {
      ...current,
      id: `${current.type.toLowerCase()}-${Date.now()}`,
      title: `${current.title} (Copy)`,
    };
    const index = blocks.findIndex((b) => b.id === current.id);
    const updated = [...blocks];
    updated.splice(index + 1, 0, duplicated);
    updatePageSections(updated);
    setSelectedBlockId(duplicated.id);
  }

  function deleteCurrent() {
    if (blocks.length <= 1) {
      alert("A page must have at least one block.");
      return;
    }
    const filtered = blocks.filter((b) => b.id !== current?.id);
    updatePageSections(filtered);
    setSelectedBlockId(filtered[0]?.id || "");
  }

  function moveCurrent(dir: "up" | "down") {
    const index = blocks.findIndex((b) => b.id === current?.id);
    if (dir === "up" && index > 0) {
      updatePageSections(arrayMove(blocks, index, index - 1));
    } else if (dir === "down" && index < blocks.length - 1) {
      updatePageSections(arrayMove(blocks, index, index + 1));
    }
  }

  function applyFooterLogoToAllPages() {
    if (!current || current.type !== "Footer") return;
    const showLogo = current.footerShowLogo !== false;
    const logoType = current.footerLogoType || "icon";
    const logoUrl = current.footerLogoUrl || "";
    const logoIcon = current.footerLogoIcon || "✦";

    let count = 0;
    const updatedPages = pages.map((page) => {
      const hasFooter = page.sections.some((s) => s.type === "Footer");
      if (!hasFooter) return page;
      count++;
      return {
        ...page,
        sections: page.sections.map((s) => {
          if (s.type !== "Footer") return s;
          return {
            ...s,
            footerShowLogo: showLogo,
            footerLogoType: logoType,
            footerLogoUrl: logoUrl,
            footerLogoIcon: logoIcon,
          };
        }),
      };
    });

    setPages(updatedPages);
    saveStoredPages(updatedPages);
    setNotice(
      showLogo
        ? `Applied footer logo to all pages (${count} footers updated).`
        : `Removed footer logo from all pages (${count} footers updated).`
    );
    setTimeout(() => setNotice(""), 3500);
  }

  function applyFullFooterToAllPages() {
    if (!current || current.type !== "Footer") return;
    let count = 0;
    const updatedPages = pages.map((page) => {
      const hasFooter = page.sections.some((s) => s.type === "Footer");
      if (!hasFooter) return page;
      count++;
      return {
        ...page,
        sections: page.sections.map((s) => {
          if (s.type !== "Footer") return s;
          return {
            ...s,
            title: current.title,
            text: current.text,
            footerCopyright: current.footerCopyright,
            footerColumns: current.footerColumns ? JSON.parse(JSON.stringify(current.footerColumns)) : undefined,
            footerSocials: current.footerSocials ? JSON.parse(JSON.stringify(current.footerSocials)) : undefined,
            footerShowLogo: current.footerShowLogo !== false,
            footerLogoType: current.footerLogoType || "icon",
            footerLogoUrl: current.footerLogoUrl || "",
            footerLogoIcon: current.footerLogoIcon || "✦",
            background: current.background,
            color: current.color,
            padding: current.padding,
          };
        }),
      };
    });

    setPages(updatedPages);
    saveStoredPages(updatedPages);
    setNotice(`Synced entire footer (text, links, columns, logo) to all pages (${count} footers updated).`);
    setTimeout(() => setNotice(""), 3500);
  }

  function syncNavbarToAllPages() {
    if (!current || current.type !== "Navbar") return;
    let count = 0;
    const updatedPages = pages.map((page) => {
      const hasNavbar = page.sections.some((s) => s.type === "Navbar");
      let nextSections: Block[];
      if (hasNavbar) {
        nextSections = page.sections.map((s) => {
          if (s.type !== "Navbar") return s;
          count++;
          return {
            ...s,
            title: current.title,
            navbarShowLogo: current.navbarShowLogo !== false,
            navbarLogoType: current.navbarLogoType || "icon",
            navbarLogoUrl: current.navbarLogoUrl || "",
            navbarLogoIcon: current.navbarLogoIcon || "✦",
            navbarLinks: current.navbarLinks ? JSON.parse(JSON.stringify(current.navbarLinks)) : [],
            navbarShowCta: current.navbarShowCta !== false,
            navbarSticky: current.navbarSticky !== false,
            buttonText: current.buttonText,
            buttonUrl: current.buttonUrl,
            background: current.background,
            color: current.color,
            padding: current.padding,
          };
        });
      } else {
        count++;
        const newNavbar: Block = {
          ...current,
          id: `navbar-${page.slug}-${Date.now()}`,
          navbarLinks: current.navbarLinks ? JSON.parse(JSON.stringify(current.navbarLinks)) : [],
        };
        nextSections = [newNavbar, ...page.sections];
      }
      return { ...page, sections: nextSections };
    });

    setPages(updatedPages);
    saveStoredPages(updatedPages);
    setNotice(`Synced Navbar (brand, links, logo, CTA) to all pages (${count} pages updated).`);
    setTimeout(() => setNotice(""), 3500);
  }

  function undo() {
    if (!history.length) return;
    setFuture((f) => [blocks, ...f]);
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    const updatedPages = pages.map((p) =>
      p.slug === activeSlug ? { ...p, sections: previous } : p
    );
    setPages(updatedPages);
    saveStoredPages(updatedPages);
  }

  function redo() {
    if (!future.length) return;
    setHistory((h) => [...h, blocks]);
    const next = future[0];
    setFuture((f) => f.slice(1));
    const updatedPages = pages.map((p) =>
      p.slug === activeSlug ? { ...p, sections: next } : p
    );
    setPages(updatedPages);
    saveStoredPages(updatedPages);
  }

  // Create page directly from builder
  function handleAddPage(e: React.FormEvent) {
    e.preventDefault();
    if (!newPageTitleInput.trim()) return;

    const slug = newPageTitleInput
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const newPage: WebsitePage = {
      id: `page-${Date.now()}`,
      title: newPageTitleInput.trim(),
      slug: slug || `page-${Date.now()}`,
      status: "published",
      updatedAt: "Just now",
      sections: [
        createDefaultNavbar(settings.title, pages),
        {
          id: `hero-${Date.now()}`,
          type: "Hero",
          title: newPageTitleInput.trim(),
          text: `Welcome to the ${newPageTitleInput.trim()} page. Customize this layout in the editor.`,
          buttonText: "Learn more",
          buttonUrl: "#",
          background: "#0c1222",
          color: "#ffffff",
          padding: 84,
          fontSize: 44,
          align: "center",
        },
        createDefaultFooter(settings.title),
      ],
    };

    const updated = [...pages, newPage];
    setPages(updated);
    saveStoredPages(updated);
    setActiveSlug(newPage.slug);
    setSelectedBlockId(newPage.sections[0].id);
    setNewPageTitleInput("");
    setAddPageModalOpen(false);
    setPageDropdownOpen(false);
    setNotice(`Page '${newPage.title}' created and selected for editing.`);
    setTimeout(() => setNotice(""), 3500);
  }

  // Remove current page from builder
  function handleRemoveCurrentPage() {
    if (activeSlug === "home") {
      alert("The Home page cannot be deleted.");
      return;
    }
    if (confirm(`Are you sure you want to delete the '${activePage.title}' page?`)) {
      const updated = pages.filter((p) => p.slug !== activeSlug);
      setPages(updated);
      saveStoredPages(updated);
      setActiveSlug("home");
      setSelectedBlockId(updated[0]?.sections[0]?.id || "");
      setNotice(`Page deleted. Switched back to Home page.`);
      setTimeout(() => setNotice(""), 3500);
    }
  }

  // Save Website Title
  function handleSaveWebsiteTitle(e: React.FormEvent) {
    e.preventDefault();
    if (!websiteTitleInput.trim()) return;
    const updatedSettings = { ...settings, title: websiteTitleInput.trim() };
    setSettings(updatedSettings);
    saveStoredSettings(updatedSettings);
    setEditingTitleModal(false);
    setNotice(`Website title updated to '${updatedSettings.title}'.`);
    setTimeout(() => setNotice(""), 3500);
  }

  // Make the site live / publish changes
  function handleGoLive() {
    const updatedSettings = {
      ...settings,
      isLive: true,
      lastPublished: "Just now",
    };
    const updatedPages = pages.map((p) =>
      p.slug === activeSlug ? { ...p, status: "published" as const, updatedAt: "Just now" } : p
    );
    setSettings(updatedSettings);
    setPages(updatedPages);
    saveStoredSettings(updatedSettings);
    saveStoredPages(updatedPages);
    setNotice(`Page '${activePage.title}' published LIVE! Site updated.`);
    setTimeout(() => setNotice(""), 4500);
  }

  const filteredWidgets = widgets.filter(
    (w) =>
      w.label.toLowerCase().includes(widgetSearch.toLowerCase()) ||
      w.desc.toLowerCase().includes(widgetSearch.toLowerCase())
  );

  if (!mounted) {
    return (
      <main className="h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#f1f4f9] flex flex-col items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-xl border border-slate-200">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <span className="text-xs font-bold text-slate-700">Loading website builder…</span>
        </div>
      </main>
    );
  }

  return (
    <main className="h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#f1f4f9] flex flex-col select-none">
      {/* Top Header Workbench Bar */}
      <header className="shrink-0 z-40 flex h-18 items-center justify-between border-b border-slate-200/90 bg-white px-4 sm:px-6 shadow-2xs">
        {/* Left: Back & Website Title */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 rounded-xl border border-slate-200/90 p-2.5 text-slate-600 hover:bg-slate-50 transition"
            title="Back to admin overview"
          >
            <ArrowLeft size={16} />
          </Link>

          {/* Website Title Badge (Click to Rename) */}
          <button
            onClick={() => {
              setWebsiteTitleInput(settings.title);
              setEditingTitleModal(true);
            }}
            className="group flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-1.5 hover:bg-indigo-50 hover:border-indigo-200 transition text-left"
            title="Click to change website title"
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-white font-bold text-xs">
              ✦
            </span>
            <div className="min-w-0 hidden sm:block">
              <span className="block text-xs font-extrabold text-slate-900 group-hover:text-indigo-700 truncate max-w-[130px]">
                {settings.title}
              </span>
              <span className="text-[9px] font-bold text-slate-400 block -mt-0.5">Click to rename</span>
            </div>
          </button>

          {/* Active Page Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setPageDropdownOpen(!pageDropdownOpen)}
              className="flex items-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/90 px-3.5 py-1.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 transition shadow-2xs"
            >
              <FileText size={14} />
              <span>Editing: {activePage.title}</span>
              <ChevronDown size={14} className={`transition ${pageDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Page Dropdown Menu */}
            {pageDropdownOpen && (
              <div className="absolute left-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-in zoom-in-95 duration-100">
                <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Switch Page to Edit
                </p>
                <div className="space-y-1 max-h-56 overflow-y-auto">
                  {pages.map((p) => (
                    <button
                      key={p.slug}
                      onClick={() => {
                        setActiveSlug(p.slug);
                        if (p.sections && p.sections[0]) {
                          setSelectedBlockId(p.sections[0].id);
                        }
                        setPageDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-left transition ${
                        p.slug === activeSlug
                          ? "bg-indigo-50 text-indigo-700 font-extrabold"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span>{p.title}</span>
                      <span className="font-mono text-[10px] text-slate-400 font-normal">/{p.slug}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-2 border-t border-slate-100 pt-2 space-y-1">
                  <button
                    onClick={() => {
                      setAddPageModalOpen(true);
                      setPageDropdownOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition"
                  >
                    <Plus size={14} /> Add New Page
                  </button>

                  {activeSlug !== "home" && (
                    <button
                      onClick={handleRemoveCurrentPage}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 size={14} /> Remove '{activePage.title}' Page
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Undo/Redo & Device Preview */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              onClick={undo}
              disabled={history.length === 0}
              title="Undo (Ctrl+Z)"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition"
            >
              <Undo2 size={16} />
            </button>
            <button
              onClick={redo}
              disabled={future.length === 0}
              title="Redo (Ctrl+Y)"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition"
            >
              <Redo2 size={16} />
            </button>
          </div>

          {/* Device preview toggles */}
          <div className="hidden sm:flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
            {[
              { n: "Desktop", I: Monitor, badge: "100%" },
              { n: "Tablet", I: Tablet, badge: "768px" },
              { n: "Mobile", I: Smartphone, badge: "390px" },
            ].map(({ n, I, badge }) => (
              <button
                key={n}
                onClick={() => setDevice(n as any)}
                title={`Switch to ${n} preview (${badge})`}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition text-xs ${
                  device === n
                    ? "bg-white text-indigo-700 shadow-2xs font-extrabold"
                    : "text-slate-500 hover:text-slate-800 font-medium"
                }`}
              >
                <I size={15} />
                <span className="hidden md:inline">{n}</span>
                {device === n && (
                  <span className="hidden lg:inline text-[9px] bg-indigo-50 text-indigo-600 px-1.5 py-0.2 rounded-md font-mono">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Full Preview Modal Button */}
          <button
            onClick={() => setFullPreviewModal(true)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
          >
            <Eye size={15} />
            <span className="hidden sm:inline">Preview</span>
          </button>
        </div>

        {/* Right: Live The Site / Publish Button */}
        <div className="flex items-center gap-2">
          <Link
            href={`/site/${activeSlug}`}
            target="_blank"
            title="Open published live website"
            className="hidden sm:flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <ExternalLink size={14} />
            Live Site
          </Link>

          <button
            onClick={handleGoLive}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-500 active:scale-95"
          >
            <Sparkles size={15} />
            Publish / Go Live
          </button>
        </div>
      </header>

      {/* Notice Banner */}
      {notice && (
        <div className="shrink-0 flex items-center justify-between border-b border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-emerald-800 animate-in slide-in-from-top-1">
          <div className="flex items-center gap-2">
            <Check size={16} className="text-emerald-600" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice("")} className="text-emerald-700 hover:text-emerald-900">
            ✕
          </button>
        </div>
      )}

      {/* Mode Switcher Bar */}
      <div className="shrink-0 flex items-center justify-between border-b border-slate-200/80 bg-white px-5 py-2.5">
        <div className="flex items-center gap-1 rounded-2xl bg-slate-100 p-1">
          <button
            onClick={() => setMode("visual")}
            className={`flex items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-bold transition ${
              mode === "visual" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <LayoutTemplate size={14} /> Visual Canvas
          </button>
          <button
            onClick={() => setMode("code")}
            className={`flex items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-bold transition ${
              mode === "code" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Code2 size={14} /> HTML Editor
          </button>
        </div>

        {/* Code Mode Quick Actions or Mobile View Toggle Bar */}
        {mode === "code" ? (
          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
              <Code2 size={13} /> Full-Width Code Editor
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(codeHtml);
                setNotice("HTML code copied to clipboard!");
                setTimeout(() => setNotice(""), 2500);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              title="Copy current HTML"
            >
              <Copy size={13} />
              <span className="hidden sm:inline">Copy HTML</span>
            </button>
            <button
              onClick={() => {
                setCodeHtml(generatedHtml);
                setNotice("Reset HTML back to current visual sections.");
                setTimeout(() => setNotice(""), 2500);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              title="Reset code from current visual sections"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">Reset Code</span>
            </button>
          </div>
        ) : (
          <div className="flex lg:hidden items-center gap-1 rounded-2xl bg-slate-100 p-1">
            <button
              onClick={() => setActiveMobileDrawer("widgets")}
              className={`rounded-xl px-3 py-1 text-xs font-bold ${
                activeMobileDrawer === "widgets" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
              }`}
            >
              + Add
            </button>
            <button
              onClick={() => setActiveMobileDrawer("canvas")}
              className={`rounded-xl px-3 py-1 text-xs font-bold ${
                activeMobileDrawer === "canvas" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
              }`}
            >
              Canvas
            </button>
            <button
              onClick={() => setActiveMobileDrawer("props")}
              className={`rounded-xl px-3 py-1 text-xs font-bold ${
                activeMobileDrawer === "props" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
              }`}
            >
              Edit Content
            </button>
          </div>
        )}
      </div>

      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={onDragCancel}
      >
        {/* Main Workspace Layout */}
        <div className="flex flex-1 min-h-0 h-full overflow-hidden relative">
          {/* Left Column: Widget Library & Sections Reorder (Visual Mode Only) */}
          {mode === "visual" && (
            <aside
              className={`w-80 shrink-0 h-full border-r border-slate-200/90 bg-[#f8fafc] p-5 overflow-y-auto ${
                activeMobileDrawer === "widgets"
                  ? "fixed inset-y-16 left-0 z-30 w-full sm:w-80 bg-white shadow-xl overflow-y-auto"
                  : "hidden lg:block"
              }`}
            >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <b className="text-sm font-extrabold text-slate-800 tracking-tight">
                  {sidebarTab === "elements" ? "Add Elements" : "Reorder Sections"}
                </b>
                <p className="text-[11px] text-slate-400 font-medium">
                  {sidebarTab === "elements"
                    ? "Click or drag elements to page"
                    : "Drag handle ⠿ or click arrows to move up/down"}
                </p>
              </div>
              <button
                onClick={() => setActiveMobileDrawer("canvas")}
                className="lg:hidden rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* Sidebar Tabs Switcher */}
            <div className="flex items-center gap-1 rounded-2xl bg-slate-200/70 p-1 mt-3">
              <button
                type="button"
                onClick={() => setSidebarTab("elements")}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                  sidebarTab === "elements"
                    ? "bg-white text-indigo-700 shadow-2xs font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Plus size={14} /> Add Elements
              </button>
              <button
                type="button"
                onClick={() => setSidebarTab("sections")}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                  sidebarTab === "sections"
                    ? "bg-white text-indigo-700 shadow-2xs font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Layers size={14} /> Reorder ({blocks.length})
              </button>
            </div>

            {sidebarTab === "elements" ? (
              <>
                {/* Widget Search Input */}
                <div className="relative mt-4">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input
                    value={widgetSearch}
                    onChange={(e) => setWidgetSearch(e.target.value)}
                    placeholder="Search elements..."
                    className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-xs font-medium outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                  {widgetSearch && (
                    <button
                      onClick={() => setWidgetSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {/* Widgets List */}
                <div className="mt-4 space-y-2.5">
                  {filteredWidgets.map((w) => (
                    <DraggableWidget key={w.type} item={w} onAdd={(t) => requestAddBlock(t)} />
                  ))}
                </div>
              </>
            ) : (
              /* Sections Reorder List */
              <div className="mt-4 space-y-2">
                <SortableContext
                  items={blocks.map((b) => `sidebar-${b.id}`)}
                  strategy={verticalListSortingStrategy}
                >
                  {blocks.map((b, idx) => (
                    <SidebarSortableSection
                      key={b.id}
                      block={b}
                      index={idx}
                      total={blocks.length}
                      selected={selectedBlockId === b.id}
                      onSelect={() => {
                        setSelectedBlockId(b.id);
                        const el = document.getElementById(`canvas-block-${b.id}`);
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                      }}
                      onMoveUp={() => moveBlock(idx, "up")}
                      onMoveDown={() => moveBlock(idx, "down")}
                      onDelete={() => {
                        if (blocks.length <= 1) {
                          alert("A page must have at least one block.");
                          return;
                        }
                        const filtered = blocks.filter((item) => item.id !== b.id);
                        updatePageSections(filtered);
                        if (selectedBlockId === b.id) {
                          setSelectedBlockId(filtered[0]?.id || "");
                        }
                      }}
                    />
                  ))}
                </SortableContext>
              </div>
            )}
          </aside>
          )}

          {/* Center Column: Interactive Canvas or Code Mode */}
          <section
            className={`flex min-w-0 min-h-0 flex-1 h-full flex-col overflow-y-auto bg-[#e9eef5] overflow-x-auto ${
              mode === "code" ? "p-2 sm:p-6" : "p-2 sm:p-4 md:p-8"
            } ${
              mode === "visual" && activeMobileDrawer !== "canvas" ? "hidden lg:flex" : "flex"
            }`}
          >
            {mode === "visual" ? (
              <div className="flex-1 pb-12 w-full flex flex-col items-center">
                {/* Device Indicator Pill */}
                {device === "Mobile" && (
                  <div className="flex items-center gap-2 mb-3 bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-full border border-slate-200/90 shadow-2xs text-[11px] font-bold text-slate-700 animate-in fade-in zoom-in-95 duration-150">
                    <Smartphone size={13} className="text-indigo-600" />
                    <span>Mobile Viewport (390px)</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-emerald-600 font-semibold">Responsive Mobile Layout</span>
                  </div>
                )}
                {device === "Tablet" && (
                  <div className="flex items-center gap-2 mb-3 bg-white/95 backdrop-blur-md px-4 py-1.5 rounded-full border border-slate-200/90 shadow-2xs text-[11px] font-bold text-slate-700 animate-in fade-in zoom-in-95 duration-150">
                    <Tablet size={13} className="text-indigo-600" />
                    <span>Tablet Viewport (768px)</span>
                  </div>
                )}

                <div
                  ref={isCanvasRef}
                  style={
                    device === "Mobile"
                      ? { width: "390px", maxWidth: "calc(100vw - 32px)", minWidth: "320px" }
                      : device === "Tablet"
                      ? { width: "768px", maxWidth: "100%" }
                      : { width: "100%", maxWidth: "1120px" }
                  }
                  className="mx-auto min-h-[640px] overflow-hidden bg-white transition-all duration-300 border border-slate-200/90 shadow-xl sm:shadow-2xl"
                >

                  {/* Canvas Header Bar: rendered only if page doesn't have an editable Navbar block yet */}
                  {!blocks.some((b) => b.type === "Navbar") && (
                    <div className="border-b border-slate-100 bg-white sticky top-0 z-40 relative">
                      <div className="flex min-h-12 py-2 items-center justify-between px-3.5 sm:px-6 text-xs font-bold text-slate-700 gap-2">
                        {/* Left: Website Name & Brand */}
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="grid h-6 w-6 place-items-center rounded-lg bg-indigo-600 text-white font-extrabold text-[11px] shrink-0 shadow-2xs">
                            ✦
                          </span>
                          <span className="tracking-tight uppercase font-extrabold text-slate-900 truncate text-[11px] sm:text-xs">
                            {settings.title}
                          </span>
                        </div>

                        {/* Button to add editable Navbar */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => addBlock("Navbar")}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 text-xs font-bold shadow-xs transition active:scale-95"
                          >
                            <Plus size={13} /> Customize Navbar
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sortable Blocks Container */}
                  <SortableContext
                    items={blocks.map((b) => b.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {blocks.map((b, idx) => (
                      <SortableBlock
                        key={b.id}
                        block={b}
                        index={idx}
                        total={blocks.length}
                        selected={selectedBlockId === b.id}
                        device={device}
                        onSelect={() => {
                          setSelectedBlockId(b.id);
                          if (window.innerWidth < 1024) setActiveMobileDrawer("props");
                        }}
                        onDelete={() => {
                          if (blocks.length <= 1) {
                            alert("A page must have at least one block.");
                            return;
                          }
                          const filtered = blocks.filter((item) => item.id !== b.id);
                          updatePageSections(filtered);
                          if (selectedBlockId === b.id) {
                            setSelectedBlockId(filtered[0]?.id || "");
                          }
                        }}
                        onDuplicate={() => {
                          const duplicated: Block = {
                            ...b,
                            id: `${b.type.toLowerCase()}-${Date.now()}`,
                            title: `${b.title} (Copy)`,
                          };
                          const updated = [...blocks];
                          updated.splice(idx + 1, 0, duplicated);
                          updatePageSections(updated);
                          setSelectedBlockId(duplicated.id);
                        }}
                        onMoveUp={() => moveBlock(idx, "up")}
                        onMoveDown={() => moveBlock(idx, "down")}
                      />
                    ))}
                  </SortableContext>

                  {/* Notice if page doesn't have a footer yet */}
                  {!blocks.some((b) => b.type === "Footer") && (
                    <div className="mx-3 sm:mx-6 my-6 p-5 sm:p-6 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 block mb-1">
                          ✦ Page Layout
                        </span>
                        <b className="text-xs sm:text-sm font-extrabold text-slate-800 block">
                          This page doesn't have a Footer yet
                        </b>
                        <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                          Add a responsive site footer with brand information, multi-column navigation links, and social badges.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => requestAddBlock("Footer", blocks.length)}
                        className="shrink-0 flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500 transition active:scale-95"
                      >
                        <Plus size={14} /> Add Proper Footer
                      </button>
                    </div>
                  )}

                  {blocks.length === 0 && (
                    <div className="p-20 text-center text-slate-400">
                      <LayoutTemplate size={36} className="mx-auto text-slate-300 mb-3" />
                      <p className="font-extrabold text-slate-700">No content on this page</p>
                      <p className="text-xs mt-1">Tap an element on the left to add your first block.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Code Editor Mode - Full-Width IDE Experience */
              <div className="grid min-h-[580px] h-full flex-1 grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-2xl">
                <div className="flex min-h-[340px] h-full flex-col border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0d1322]">
                  <div className="border-b border-slate-800 px-5 py-3.5 text-xs font-bold text-slate-300 flex justify-between items-center bg-[#090d18]">
                    <div className="flex items-center gap-2">
                      <Code2 size={15} className="text-indigo-400" />
                      <span>HTML / CSS Editor</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      ● Live Realtime
                    </span>
                  </div>
                  <textarea
                    value={codeHtml}
                    onChange={(e) => setCodeHtml(e.target.value)}
                    spellCheck={false}
                    className="min-h-0 flex-1 resize-none bg-[#0d1322] p-5 font-mono text-xs leading-relaxed text-emerald-300 outline-none selection:bg-indigo-600 selection:text-white"
                    placeholder="Enter or paste your custom HTML code here..."
                  />
                </div>
                <div className="flex min-h-[340px] h-full flex-col bg-white">
                  <div className="border-b border-slate-100 px-5 py-3.5 text-xs font-bold text-slate-700 bg-slate-50 flex justify-between items-center">
                    <span className="flex items-center gap-2">
                      <Eye size={15} className="text-slate-500" />
                      Live Rendered Preview
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">Renders as you type</span>
                  </div>
                  <iframe
                    title="Code Output Preview"
                    sandbox="allow-scripts"
                    srcDoc={codeHtml}
                    className="h-full w-full border-0 flex-1 min-h-[420px]"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Right Column: Element Properties Inspector (Visual Mode Only) */}
          {mode === "visual" && (
            <aside
              className={`w-80 shrink-0 h-full border-l border-slate-200/90 bg-white p-6 overflow-y-auto ${
                activeMobileDrawer === "props"
                  ? "fixed inset-y-16 right-0 z-30 w-full sm:w-80 bg-white shadow-xl overflow-y-auto"
                  : "hidden lg:block"
              }`}
            >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2">
                <Settings2 size={18} className="text-indigo-600" />
                <b className="text-sm font-extrabold text-slate-800 tracking-tight">Edit Content & Media</b>
              </div>
              <button
                onClick={() => setActiveMobileDrawer("canvas")}
                className="lg:hidden rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {current ? (
              <div className="mt-5 space-y-5">
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 text-xs">
                  <span className="font-bold text-slate-600">Block Type</span>
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-extrabold text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                    {current.type}
                  </span>
                </div>

                {/* Section Position & Quick Move Bar */}
                <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Position</span>
                    <p className="text-xs font-extrabold text-slate-800">
                      Section {blocks.findIndex((b) => b.id === current.id) + 1} of {blocks.length}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveCurrent("up")}
                      disabled={blocks.findIndex((b) => b.id === current.id) === 0}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-30 transition"
                      title="Move section Up"
                    >
                      <ArrowUp size={13} /> Up
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCurrent("down")}
                      disabled={blocks.findIndex((b) => b.id === current.id) === blocks.length - 1}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-30 transition"
                      title="Move section Down"
                    >
                      <ArrowDown size={13} /> Down
                    </button>
                  </div>
                </div>

                {/* Text Editing (hidden for Navbar as Navbar has dedicated Brand & Logo section) */}
                {current.type !== "Navbar" && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {current.type === "Image"
                          ? "Image Title / Headline"
                          : current.type === "Video"
                          ? "Video Title / Headline"
                          : "Headline / Title Text"}
                      </label>
                      <input
                        value={current.title}
                        onChange={(e) => updateCurrent("title", e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold text-slate-700">
                          {current.type === "Image"
                            ? "Image Description / Details"
                            : current.type === "Video"
                            ? "Video Description / Summary"
                            : "Description / Body Text"}
                        </label>
                        {(current.type === "Image" || current.type === "Video") && (
                          <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-md">
                            Text Content
                          </span>
                        )}
                      </div>
                      <textarea
                        rows={3}
                        value={current.text || ""}
                        onChange={(e) => updateCurrent("text", e.target.value)}
                        placeholder={
                          current.type === "Image"
                            ? "Write a description, story, or details to accompany this image..."
                            : current.type === "Video"
                            ? "Explain what this video is about or summarize key highlights..."
                            : "Enter description..."
                        }
                        className="w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-xs font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                      />
                    </div>
                  </>
                )}

                {/* Hero Background Media Studio (Image / Video / Color / Gradient) */}
                {current.type === "Hero" && (
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <b className="block text-xs font-extrabold text-slate-800">
                          Hero Background (Image / Video / Color)
                        </b>
                        <span className="text-[10px] text-slate-500">
                          Select background image, looping video, or color
                        </span>
                      </div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-md">
                        {current.heroBgType === "image"
                          ? "🖼️ Image"
                          : current.heroBgType === "video"
                          ? "🎬 Video"
                          : "🎨 Color"}
                      </span>
                    </div>

                    {/* Mode Selector */}
                    <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-indigo-200/60 bg-white p-1">
                      <button
                        type="button"
                        onClick={() => updateCurrent("heroBgType", "color")}
                        className={`rounded-lg py-2 text-xs font-bold transition flex items-center justify-center gap-1 ${
                          !current.heroBgType || current.heroBgType === "color"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <span>🎨 Color</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrent({
                            heroBgType: "image",
                            heroBgImageUrl: current.heroBgImageUrl || stockHeroBgImages[0].url,
                            heroBgOverlayOpacity: current.heroBgOverlayOpacity ?? 50,
                          })
                        }
                        className={`rounded-lg py-2 text-xs font-bold transition flex items-center justify-center gap-1 ${
                          current.heroBgType === "image"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <span>🖼️ Image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrent({
                            heroBgType: "video",
                            heroBgVideoUrl: current.heroBgVideoUrl || stockHeroBgVideos[0].url,
                            heroBgOverlayOpacity: current.heroBgOverlayOpacity ?? 50,
                          })
                        }
                        className={`rounded-lg py-2 text-xs font-bold transition flex items-center justify-center gap-1 ${
                          current.heroBgType === "video"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <span>🎬 Video</span>
                      </button>
                    </div>

                    {/* Background Image Controls */}
                    {current.heroBgType === "image" && (
                      <div className="space-y-3 pt-1">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Hero Background Image URL
                          </label>
                          <input
                            value={current.heroBgImageUrl || ""}
                            onChange={(e) => updateCurrent("heroBgImageUrl", e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                            Curated Hero Background Photos:
                          </span>
                          <div className="grid grid-cols-1 gap-1.5">
                            {stockHeroBgImages.map((img) => (
                              <button
                                key={img.label}
                                type="button"
                                onClick={() => updateCurrent("heroBgImageUrl", img.url)}
                                className={`flex items-center gap-2 rounded-xl p-1.5 text-left border transition ${
                                  current.heroBgImageUrl === img.url
                                    ? "border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-500/20"
                                    : "border-slate-200 bg-white hover:border-indigo-300"
                                }`}
                              >
                                <img src={img.url} alt={img.label} className="h-7 w-12 rounded-lg object-cover" />
                                <span className="text-[11px] font-bold text-slate-700 truncate">{img.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Darkness Overlay Slider */}
                        <div className="rounded-xl bg-white p-3 border border-indigo-100 space-y-2">
                          <div className="flex justify-between text-[11px] font-bold text-slate-700">
                            <span>Darkness Overlay</span>
                            <span className="text-indigo-600 font-mono">
                              {current.heroBgOverlayOpacity ?? 50}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="90"
                            step="5"
                            value={current.heroBgOverlayOpacity ?? 50}
                            onChange={(e) => updateCurrent("heroBgOverlayOpacity", Number(e.target.value))}
                            className="w-full"
                          />
                          <p className="text-[10px] text-slate-400">
                            Ensures headline text is high-contrast and crystal clear over any photo.
                          </p>
                        </div>

                        {/* Frosted Blur Toggle */}
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer rounded-xl bg-white p-2.5 border border-indigo-100">
                          <input
                            type="checkbox"
                            checked={!!current.heroBgBlur}
                            onChange={(e) => updateCurrent("heroBgBlur", e.target.checked)}
                            className="rounded text-indigo-600"
                          />
                          <span>Apply Soft Backdrop Blur (Frosted Glass)</span>
                        </label>
                      </div>
                    )}

                    {/* Background Video Controls */}
                    {current.heroBgType === "video" && (
                      <div className="space-y-3 pt-1">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Hero Background Video URL (MP4 / WebM or YouTube embed)
                          </label>
                          <input
                            value={current.heroBgVideoUrl || ""}
                            onChange={(e) => updateCurrent("heroBgVideoUrl", e.target.value)}
                            placeholder="https://assets.mixkit.co/...mp4 or YouTube URL"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                            Curated Hero Video Loops:
                          </span>
                          <div className="space-y-1.5">
                            {stockHeroBgVideos.map((vid) => (
                              <button
                                key={vid.label}
                                type="button"
                                onClick={() => updateCurrent("heroBgVideoUrl", vid.url)}
                                className={`flex w-full items-center gap-2 rounded-xl p-2 text-left border text-xs font-bold transition ${
                                  current.heroBgVideoUrl === vid.url
                                    ? "border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-500/20 text-indigo-700"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                                }`}
                              >
                                <Play size={12} className="text-indigo-600 shrink-0" />
                                <span className="truncate">{vid.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Darkness Overlay Slider */}
                        <div className="rounded-xl bg-white p-3 border border-indigo-100 space-y-2">
                          <div className="flex justify-between text-[11px] font-bold text-slate-700">
                            <span>Darkness Overlay</span>
                            <span className="text-indigo-600 font-mono">
                              {current.heroBgOverlayOpacity ?? 50}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="90"
                            step="5"
                            value={current.heroBgOverlayOpacity ?? 50}
                            onChange={(e) => updateCurrent("heroBgOverlayOpacity", Number(e.target.value))}
                            className="w-full"
                          />
                          <p className="text-[10px] text-slate-400">
                            Darkens background video so the typography pops with crisp contrast.
                          </p>
                        </div>

                        {/* Frosted Blur Toggle */}
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer rounded-xl bg-white p-2.5 border border-indigo-100">
                          <input
                            type="checkbox"
                            checked={!!current.heroBgBlur}
                            onChange={(e) => updateCurrent("heroBgBlur", e.target.checked)}
                            className="rounded text-indigo-600"
                          />
                          <span>Apply Soft Backdrop Blur (Frosted Glass)</span>
                        </label>

                        <div className="rounded-xl bg-indigo-100/60 p-2.5 text-[11px] text-indigo-900 flex items-center gap-2">
                          <Sparkles size={14} className="text-indigo-600 shrink-0" />
                          <span>Autoplays silently on loop with mobile optimization.</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Hero Supporting Inline Media (Image / Video beside or below text) */}
                {current.type === "Hero" && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/30 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <b className="block text-xs font-bold text-slate-800">
                          Supporting Inline Media (Optional)
                        </b>
                        <span className="text-[10px] text-slate-500">
                          Add supporting image or video card beside headline
                        </span>
                      </div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                        {current.heroMediaType || "none"}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-indigo-200/60 bg-white p-1">
                      <button
                        type="button"
                        onClick={() => updateCurrent("heroMediaType", "none")}
                        className={`rounded-lg py-1.5 text-xs font-bold transition ${
                          !current.heroMediaType || current.heroMediaType === "none"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        No Media
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrent({
                            heroMediaType: "image",
                            imageUrl: current.imageUrl || stockImages[0].url,
                            heroMediaPosition: current.heroMediaPosition || "right",
                          })
                        }
                        className={`rounded-lg py-1.5 text-xs font-bold transition ${
                          current.heroMediaType === "image"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        + Image
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrent({
                            heroMediaType: "video",
                            videoUrl: current.videoUrl || stockVideos[0].url,
                            heroMediaPosition: current.heroMediaPosition || "right",
                          })
                        }
                        className={`rounded-lg py-1.5 text-xs font-bold transition ${
                          current.heroMediaType === "video"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        + Video
                      </button>
                    </div>

                    {/* Editorial Text Width Notice */}
                    <div className="rounded-xl bg-white/80 p-2.5 border border-indigo-100 flex items-center gap-2 text-[11px] text-indigo-800">
                      <Sparkles size={14} className="text-indigo-600 shrink-0" />
                      <span>
                        Headline and subtitle text width is strictly styled <strong>&lt; 65%</strong> of device width.
                      </span>
                    </div>

                    {current.heroMediaType === "image" && (
                      <div className="space-y-3 pt-1">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Supporting Image URL
                          </label>
                          <input
                            value={current.imageUrl || ""}
                            onChange={(e) => updateCurrent("imageUrl", e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {stockImages.slice(0, 3).map((img) => (
                            <button
                              key={img.label}
                              type="button"
                              onClick={() => updateCurrent("imageUrl", img.url)}
                              className="flex items-center gap-2 rounded-lg bg-white p-1.5 text-left border border-slate-200 hover:border-indigo-400 transition"
                            >
                              <img src={img.url} alt={img.label} className="h-6 w-9 rounded object-cover" />
                              <span className="text-[11px] font-bold text-slate-700 truncate">{img.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {current.heroMediaType === "video" && (
                      <div className="space-y-3 pt-1">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Supporting Video Embed URL
                          </label>
                          <input
                            value={current.videoUrl || ""}
                            onChange={(e) => updateCurrent("videoUrl", e.target.value)}
                            placeholder="https://www.youtube.com/embed/..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div className="space-y-1">
                          {stockVideos.map((vid) => (
                            <button
                              key={vid.label}
                              type="button"
                              onClick={() => updateCurrent("videoUrl", vid.url)}
                              className="flex w-full items-center gap-2 rounded-lg bg-white p-2 text-left border border-slate-200 hover:border-indigo-400 text-xs font-bold text-slate-700"
                            >
                              <Play size={12} className="text-indigo-600" />
                              <span>{vid.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {current.heroMediaType && current.heroMediaType !== "none" && (
                      <div className="space-y-2 pt-2 border-t border-indigo-100">
                        <label className="block text-[11px] font-bold text-slate-700">Placement</label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: "right", label: "Right" },
                            { id: "bottom", label: "Below" },
                            { id: "left", label: "Left" },
                          ].map((pos) => (
                            <button
                              key={pos.id}
                              type="button"
                              onClick={() => updateCurrent("heroMediaPosition", pos.id)}
                              className={`rounded-lg py-1.5 text-xs font-bold border transition ${
                                (current.heroMediaPosition || "right") === pos.id
                                  ? "border-indigo-600 bg-white text-indigo-700 shadow-2xs"
                                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              {pos.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Navbar Element Settings (Editable with Drag and Drop, Add/Delete Nav Items, Logo, CTA) */}
                {current.type === "Navbar" && (() => {
                  const links = current.navbarLinks || [];
                  const isLogoVisible = current.navbarShowLogo !== false;
                  const logoType = current.navbarLogoType || "icon";
                  const currentLogoIcon = current.navbarLogoIcon || "✦";

                  return (
                    <div className="space-y-4">
                      {/* Brand & Logo Settings */}
                      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3.5 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <b className="block text-xs font-extrabold text-slate-800">
                            Brand Name & Logo
                          </b>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isLogoVisible ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                            {isLogoVisible ? "Logo Visible" : "Logo Hidden"}
                          </span>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Brand Name / Website Title</label>
                          <input
                            value={current.title || ""}
                            onChange={(e) => updateCurrent("title", e.target.value)}
                            placeholder="e.g. Studio Apex"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1.5">Logo Visibility</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => updateCurrent("navbarShowLogo", true)}
                              className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border ${
                                isLogoVisible
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              <span>✦</span> Show Logo
                            </button>
                            <button
                              type="button"
                              onClick={() => updateCurrent("navbarShowLogo", false)}
                              className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border ${
                                !isLogoVisible
                                  ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              <span>✕</span> Hide Logo
                            </button>
                          </div>
                        </div>

                        {isLogoVisible && (
                          <div className="rounded-xl border border-indigo-200/70 bg-white p-3 space-y-3">
                            <div>
                              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                                Logo Style
                              </label>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => updateCurrent("navbarLogoType", "icon")}
                                  className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition ${
                                    logoType === "icon"
                                      ? "bg-indigo-50 border-indigo-500 text-indigo-700 font-extrabold"
                                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-white"
                                  }`}
                                >
                                  ✦ Icon Badge
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateCurrent("navbarLogoType", "image")}
                                  className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition ${
                                    logoType === "image"
                                      ? "bg-indigo-50 border-indigo-500 text-indigo-700 font-extrabold"
                                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-white"
                                  }`}
                                >
                                  🖼 Custom Image
                                </button>
                              </div>
                            </div>

                            {logoType === "icon" ? (
                              <div className="space-y-2.5">
                                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-200">
                                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-xs shrink-0">
                                    <DynamicIcon name={currentLogoIcon} size={20} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => openIconPicker("navbarLogo", undefined, currentLogoIcon, "Select Navbar Brand Icon")}
                                      className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-extrabold border border-indigo-200 shadow-2xs transition"
                                    >
                                      <Search size={13} /> Choose React Icon
                                    </button>
                                  </div>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                  {["✦", "⚡", "★", "▲", "◆", "◈", "💎", "👑", "🚀", "🌐", "🔥", "✨"].map((ic) => (
                                    <button
                                      key={ic}
                                      type="button"
                                      onClick={() => updateCurrent("navbarLogoIcon", ic)}
                                      className={`h-7 w-7 rounded-lg text-xs font-bold border transition ${
                                        currentLogoIcon === ic
                                          ? "bg-indigo-600 text-white border-indigo-600"
                                          : "bg-slate-50 border-slate-200 hover:bg-indigo-50 text-slate-700"
                                      }`}
                                    >
                                      {ic}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <div>
                                <label className="block text-[11px] font-bold text-slate-600 mb-1">Logo Image URL</label>
                                <input
                                  value={current.navbarLogoUrl || ""}
                                  onChange={(e) => updateCurrent("navbarLogoUrl", e.target.value)}
                                  placeholder="https://... (SVG, PNG, WebP)"
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Navigation Links with Drag & Drop Reordering, Add & Delete */}
                      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3.5 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <div>
                            <b className="block text-xs font-extrabold text-slate-800">
                              Navigation Links ({links.length})
                            </b>
                            <span className="text-[10px] text-slate-500">
                              Drag ⠿ or use arrows to reorder · add or delete items
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const newLinkNum = links.length + 1;
                              const nextLinks = [
                                ...links,
                                {
                                  id: `nav-${Date.now()}`,
                                  label: `Link ${newLinkNum}`,
                                  url: "#",
                                },
                              ];
                              updateCurrent("navbarLinks", nextLinks);
                              setNotice("Added new navigation item.");
                              setTimeout(() => setNotice(""), 2000);
                            }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-2xs active:scale-95"
                          >
                            <Plus size={13} /> Add Item
                          </button>
                        </div>

                        {/* Links List with Drag and Drop */}
                        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                          {links.map((link, idx) => (
                            <div
                              key={link.id || idx}
                              draggable={true}
                              onDragStart={(e) => {
                                e.dataTransfer.setData("text/plain", String(idx));
                                setDraggingNavIdx(idx);
                              }}
                              onDragEnd={() => setDraggingNavIdx(null)}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                const fromIdx = Number(e.dataTransfer.getData("text/plain"));
                                if (!isNaN(fromIdx) && fromIdx !== idx) {
                                  const reordered = arrayMove(links, fromIdx, idx);
                                  updateCurrent("navbarLinks", reordered);
                                }
                                setDraggingNavIdx(null);
                              }}
                              className={`rounded-2xl border p-3 space-y-2 bg-white transition shadow-2xs ${
                                draggingNavIdx === idx
                                  ? "border-dashed border-indigo-500 opacity-40"
                                  : "border-slate-200 hover:border-indigo-300"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <div
                                    className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-indigo-600 transition"
                                    title="Drag to reorder nav item"
                                  >
                                    <GripVertical size={15} />
                                  </div>
                                  <span className="text-[11px] font-extrabold text-slate-800">
                                    Item #{idx + 1}
                                  </span>
                                  <div className="flex items-center rounded-lg bg-slate-100 p-0.5 ml-1">
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() => {
                                        const reordered = arrayMove(links, idx, idx - 1);
                                        updateCurrent("navbarLinks", reordered);
                                      }}
                                      className="p-1 rounded text-slate-600 hover:text-indigo-600 disabled:opacity-25 transition"
                                      title="Move Up"
                                    >
                                      <ArrowUp size={11} />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === links.length - 1}
                                      onClick={() => {
                                        const reordered = arrayMove(links, idx, idx + 1);
                                        updateCurrent("navbarLinks", reordered);
                                      }}
                                      className="p-1 rounded text-slate-600 hover:text-indigo-600 disabled:opacity-25 transition"
                                      title="Move Down"
                                    >
                                      <ArrowDown size={11} />
                                    </button>
                                  </div>
                                </div>

                                {/* Delete Nav Item Button */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const filtered = links.filter((_, i) => i !== idx);
                                    updateCurrent("navbarLinks", filtered);
                                    setNotice(`Deleted '${link.label}'.`);
                                    setTimeout(() => setNotice(""), 2000);
                                  }}
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition"
                                  title="Delete navigation item"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Label</label>
                                  <input
                                    value={link.label}
                                    onChange={(e) => {
                                      const updated = [...links];
                                      updated[idx] = { ...updated[idx], label: e.target.value };
                                      updateCurrent("navbarLinks", updated);
                                    }}
                                    placeholder="e.g. Services"
                                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-indigo-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500 mb-0.5">URL / Route</label>
                                  <input
                                    value={link.url}
                                    onChange={(e) => {
                                      const updated = [...links];
                                      updated[idx] = { ...updated[idx], url: e.target.value };
                                      updateCurrent("navbarLinks", updated);
                                    }}
                                    placeholder="e.g. /site/services"
                                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono outline-none focus:border-indigo-500"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}

                          {links.length === 0 && (
                            <div className="p-4 text-center text-xs text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
                              No navigation links. Click "+ Add Item" to add your first link.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Call to Action (CTA) Button */}
                      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3.5 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={current.navbarShowCta !== false}
                              onChange={(e) => updateCurrent("navbarShowCta", e.target.checked)}
                              className="h-4 w-4 rounded text-indigo-600 accent-indigo-600"
                            />
                            <span className="text-xs font-bold text-slate-800">CTA Action Button</span>
                          </label>
                        </div>

                        {current.navbarShowCta !== false && (
                          <div className="rounded-xl border border-indigo-200/60 bg-white p-3 space-y-2.5">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Button Text</label>
                              <input
                                value={current.buttonText || ""}
                                onChange={(e) => updateCurrent("buttonText", e.target.value)}
                                placeholder="e.g. Get in touch"
                                className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold outline-none focus:border-indigo-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Button Link URL</label>
                              <input
                                value={current.buttonUrl || ""}
                                onChange={(e) => updateCurrent("buttonUrl", e.target.value)}
                                placeholder="e.g. /site/contact"
                                className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-mono outline-none focus:border-indigo-500"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Sticky Behavior & Colors */}
                      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3.5 shadow-2xs">
                        <b className="block text-xs font-extrabold text-slate-800">Layout & Sticky Behavior</b>
                        <label className="flex items-center gap-2 cursor-pointer rounded-xl bg-white p-2.5 border border-slate-200">
                          <input
                            type="checkbox"
                            checked={current.navbarSticky !== false}
                            onChange={(e) => updateCurrent("navbarSticky", e.target.checked)}
                            className="h-4 w-4 rounded text-indigo-600 accent-indigo-600"
                          />
                          <span className="text-xs font-bold text-slate-700">Sticky Navbar on Scroll</span>
                        </label>

                        {/* Quick Background Presets */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Navbar Background Color</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={current.background?.startsWith("#") ? current.background : "#ffffff"}
                              onChange={(e) => updateCurrent("background", e.target.value)}
                              className="h-9 w-12 rounded-xl border border-slate-200 cursor-pointer p-0.5"
                            />
                            <input
                              value={current.background || "#ffffff"}
                              onChange={(e) => updateCurrent("background", e.target.value)}
                              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono"
                            />
                          </div>
                          <div className="flex items-center gap-1.5 mt-2">
                            {[
                              { c: "#ffffff", label: "White" },
                              { c: "#0c1222", label: "Dark" },
                              { c: "#f8fafc", label: "Slate" },
                              { c: "#4f46e5", label: "Indigo" },
                            ].map(({ c, label }) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => updateCurrent({ background: c, color: c === "#ffffff" || c === "#f8fafc" ? "#0f172a" : "#ffffff" })}
                                className="px-2.5 py-1 rounded-lg text-[10px] font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Text & Links Color</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={current.color?.startsWith("#") ? current.color : "#0f172a"}
                              onChange={(e) => updateCurrent("color", e.target.value)}
                              className="h-9 w-12 rounded-xl border border-slate-200 cursor-pointer p-0.5"
                            />
                            <input
                              value={current.color || "#0f172a"}
                              onChange={(e) => updateCurrent("color", e.target.value)}
                              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Sync to all pages button */}
                      <button
                        type="button"
                        onClick={syncNavbarToAllPages}
                        className="flex items-center justify-center gap-2 w-full rounded-2xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500 transition active:scale-95"
                      >
                        <Sparkles size={15} /> Apply This Navbar to All Pages
                      </button>
                    </div>
                  );
                })()}

                {/* Footer Element Settings */}
                {current.type === "Footer" && (() => {
                  const footerCols = current.footerColumns && current.footerColumns.length > 0
                    ? current.footerColumns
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

                  const footerSocials = current.footerSocials && current.footerSocials.length > 0
                    ? current.footerSocials
                    : [
                        { platform: "Twitter / X", url: "https://twitter.com", icon: "𝕏" },
                        { platform: "LinkedIn", url: "https://linkedin.com", icon: "in" },
                        { platform: "GitHub", url: "https://github.com", icon: "gh" },
                        { platform: "Instagram", url: "https://instagram.com", icon: "ig" },
                      ];

                  const isLogoVisible = current.footerShowLogo !== false;
                  const logoType = current.footerLogoType || "icon";
                  const currentLogoIcon = current.footerLogoIcon || "✦";
                  const currentLogoUrl = current.footerLogoUrl || "";

                  const iconPresets = ["✦", "⚡", "★", "▲", "◆", "◈", "💎", "👑", "🚀", "🌐", "🔥", "✨"];

                  return (
                    <div className="space-y-4">
                      {/* Logo & Brand Controls */}
                      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3.5 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <b className="block text-xs font-extrabold text-slate-800">
                            Footer Brand & Logo
                          </b>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isLogoVisible ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                            {isLogoVisible ? "Logo Visible" : "Logo Removed"}
                          </span>
                        </div>

                        {/* Add / Remove Logo Toggle */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                            Logo Visibility
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => updateCurrent("footerShowLogo", true)}
                              className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border ${
                                isLogoVisible
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              <span>✦</span> Show Logo
                            </button>
                            <button
                              type="button"
                              onClick={() => updateCurrent("footerShowLogo", false)}
                              className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border ${
                                !isLogoVisible
                                  ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              <span>✕</span> Remove Logo
                            </button>
                          </div>
                        </div>

                        {/* Logo Customization when visible */}
                        {isLogoVisible ? (
                          <div className="rounded-xl border border-indigo-200/70 bg-white p-3 space-y-3">
                            <div>
                              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                                Logo Style
                              </label>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => updateCurrent("footerLogoType", "icon")}
                                  className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition ${
                                    logoType === "icon"
                                      ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-white"
                                  }`}
                                >
                                  ✦ Icon Badge
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateCurrent("footerLogoType", "image")}
                                  className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition ${
                                    logoType === "image"
                                      ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-white"
                                  }`}
                                >
                                  🖼 Custom Image
                                </button>
                              </div>
                            </div>

                            {logoType === "icon" ? (
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                                    Brand Icon Badge
                                  </label>
                                  <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded font-bold">
                                    {currentLogoIcon}
                                  </span>
                                </div>

                                {/* Active Icon Preview & Search Button */}
                                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-200">
                                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-xs shrink-0">
                                    <DynamicIcon name={currentLogoIcon || "✦"} size={20} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => openIconPicker("footerLogo", undefined, currentLogoIcon, "Select Footer Brand Icon")}
                                      className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-extrabold border border-indigo-200 shadow-2xs transition"
                                    >
                                      <Search size={13} /> Browse & Search React Icons
                                    </button>
                                  </div>
                                </div>

                                {/* Quick React Icon Presets */}
                                <div>
                                  <label className="block text-[10px] text-slate-500 mb-1 font-semibold">
                                    Quick Icon Presets:
                                  </label>
                                  <div className="flex flex-wrap gap-1.5">
                                    {[
                                      { id: "FaRocket", label: "Rocket" },
                                      { id: "FaBolt", label: "Bolt" },
                                      { id: "FaCrown", label: "Crown" },
                                      { id: "FaGem", label: "Gem" },
                                      { id: "FaFire", label: "Fire" },
                                      { id: "FaStar", label: "Star" },
                                      { id: "FaGlobe", label: "Globe" },
                                      { id: "FaShieldHalved", label: "Shield" },
                                      { id: "FaLightbulb", label: "Idea" },
                                      { id: "✦", label: "Sparkle" },
                                    ].map((preset) => (
                                      <button
                                        key={preset.id}
                                        type="button"
                                        onClick={() => updateCurrent("footerLogoIcon", preset.id)}
                                        className={`flex items-center gap-1 py-1 px-2 rounded-lg text-xs font-bold border transition ${
                                          currentLogoIcon === preset.id
                                            ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50"
                                        }`}
                                      >
                                        <DynamicIcon name={preset.id} size={12} />
                                        <span>{preset.label}</span>
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <div className="pt-1">
                                  <label className="block text-[10px] text-slate-500 mb-1">
                                    Or type custom React Icon name or symbol:
                                  </label>
                                  <input
                                    value={currentLogoIcon}
                                    onChange={(e) => updateCurrent("footerLogoIcon", e.target.value)}
                                    placeholder="e.g. FaRocket, FaCrown, 🏢, ⚡, ✦"
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold outline-none focus:border-indigo-500 focus:bg-white"
                                  />
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                                  Image Logo URL
                                </label>
                                <input
                                  value={currentLogoUrl}
                                  onChange={(e) => updateCurrent("footerLogoUrl", e.target.value)}
                                  placeholder="https://example.com/logo.png"
                                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-mono outline-none focus:border-indigo-500 focus:bg-white"
                                />
                                {currentLogoUrl && (
                                  <div className="flex items-center gap-2 pt-1">
                                    <img
                                      src={currentLogoUrl}
                                      alt="Preview"
                                      className="h-7 w-7 rounded-lg object-contain bg-slate-900 p-0.5"
                                      onError={(e) => {
                                        (e.currentTarget as HTMLElement).style.display = "none";
                                      }}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => updateCurrent("footerLogoUrl", "")}
                                      className="text-[11px] text-rose-600 hover:underline font-semibold"
                                    >
                                      Clear image
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Apply Logo to All Footers */}
                            <div className="pt-1 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={applyFooterLogoToAllPages}
                                className="w-full py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition flex items-center justify-center gap-1.5 border border-indigo-200/60"
                                title="Replicate this logo setting across every page in your site"
                              >
                                <Globe size={13} /> Apply Logo to All Footers Across Site
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 space-y-2">
                            <p className="text-xs text-rose-700 font-medium leading-relaxed">
                              Logo is currently <b>removed</b> from this footer.
                            </p>
                            <button
                              type="button"
                              onClick={applyFooterLogoToAllPages}
                              className="w-full py-2 px-3 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold transition flex items-center justify-center gap-1.5 border border-rose-300"
                              title="Remove logo from all footers across the site"
                            >
                              <Trash2 size={13} /> Remove Logo From All Footers Across Site
                            </button>
                          </div>
                        )}

                        {/* Brand Texts */}
                        <div className="space-y-2.5 pt-1">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Brand Name
                            </label>
                            <input
                              value={current.title}
                              onChange={(e) => updateCurrent("title", e.target.value)}
                              placeholder={settings.title}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Brand Tagline
                            </label>
                            <textarea
                              rows={2}
                              value={current.text || ""}
                              onChange={(e) => updateCurrent("text", e.target.value)}
                              placeholder="Crafting distinct digital experiences..."
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-indigo-500 resize-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Copyright Notice
                            </label>
                            <input
                              value={current.footerCopyright || ""}
                              onChange={(e) => updateCurrent("footerCopyright", e.target.value)}
                              placeholder={`© ${new Date().getFullYear()} ${current.title || "Website"}. All rights reserved.`}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-indigo-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Footer Navigation Columns & Links Editor */}
                      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-4 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <div>
                            <b className="block text-xs font-extrabold text-slate-800">
                              Footer Columns & Links
                            </b>
                            <span className="text-[10px] text-slate-500">
                              Edit link texts, URLs, or add new columns
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const updatedCols = [
                                ...footerCols,
                                {
                                  title: `Column ${footerCols.length + 1}`,
                                  links: [
                                    { label: "New Link", url: "#" },
                                  ],
                                },
                              ];
                              updateCurrent("footerColumns", updatedCols);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-indigo-700 transition"
                          >
                            <Plus size={12} /> Add Column
                          </button>
                        </div>

                        {footerCols.map((col, colIdx) => (
                          <div
                            key={colIdx}
                            className="rounded-xl border border-slate-200 bg-white p-3 space-y-3 shadow-2xs"
                          >
                            {/* Column Header & Title Input */}
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                              <div className="flex-1">
                                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                                  Column #{colIdx + 1} Title
                                </label>
                                <input
                                  value={col.title}
                                  onChange={(e) => {
                                    const nextCols = [...footerCols];
                                    nextCols[colIdx] = { ...nextCols[colIdx], title: e.target.value };
                                    updateCurrent("footerColumns", nextCols);
                                  }}
                                  placeholder="e.g. Navigation, Company, Legal"
                                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold outline-none focus:border-indigo-500 focus:bg-white"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (footerCols.length <= 1) {
                                    alert("Footer should have at least one column.");
                                    return;
                                  }
                                  const nextCols = footerCols.filter((_, i) => i !== colIdx);
                                  updateCurrent("footerColumns", nextCols);
                                }}
                                className="mt-4 p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                                title="Delete Column"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>

                            {/* Column Links List */}
                            <div className="space-y-2">
                              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                Column Links ({col.links.length})
                              </label>

                              {col.links.map((link, linkIdx) => (
                                <div
                                  key={linkIdx}
                                  className="flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-50 border border-slate-100"
                                >
                                  {/* Link Label / Text */}
                                  <div className="flex-1">
                                    <label className="block text-[9px] text-slate-500 mb-0.5">Link Text</label>
                                    <input
                                      value={link.label}
                                      onChange={(e) => {
                                        const nextCols = [...footerCols];
                                        const nextLinks = [...nextCols[colIdx].links];
                                        nextLinks[linkIdx] = { ...nextLinks[linkIdx], label: e.target.value };
                                        nextCols[colIdx] = { ...nextCols[colIdx], links: nextLinks };
                                        updateCurrent("footerColumns", nextCols);
                                      }}
                                      placeholder="Link Text"
                                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium outline-none focus:border-indigo-500"
                                      title="Display Text for Link"
                                    />
                                  </div>

                                  {/* Link Destination / URL */}
                                  <div className="flex-1">
                                    <label className="block text-[9px] text-slate-500 mb-0.5">Link URL</label>
                                    <input
                                      value={link.url}
                                      onChange={(e) => {
                                        const nextCols = [...footerCols];
                                        const nextLinks = [...nextCols[colIdx].links];
                                        nextLinks[linkIdx] = { ...nextLinks[linkIdx], url: e.target.value };
                                        nextCols[colIdx] = { ...nextCols[colIdx], links: nextLinks };
                                        updateCurrent("footerColumns", nextCols);
                                      }}
                                      placeholder="/site/... or https://"
                                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono outline-none focus:border-indigo-500"
                                      title="Destination URL"
                                    />
                                  </div>

                                  {/* Delete Link Button */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextCols = [...footerCols];
                                      nextCols[colIdx] = {
                                        ...nextCols[colIdx],
                                        links: nextCols[colIdx].links.filter((_, i) => i !== linkIdx),
                                      };
                                      updateCurrent("footerColumns", nextCols);
                                    }}
                                    className="mt-3.5 p-1 text-slate-400 hover:text-rose-600 rounded transition"
                                    title="Delete Link"
                                  >
                                    <X size={13} />
                                  </button>
                                </div>
                              ))}

                              {/* Add Link to Column */}
                              <button
                                type="button"
                                onClick={() => {
                                  const nextCols = [...footerCols];
                                  nextCols[colIdx] = {
                                    ...nextCols[colIdx],
                                    links: [
                                      ...nextCols[colIdx].links,
                                      { label: "New Link", url: "#" },
                                    ],
                                  };
                                  updateCurrent("footerColumns", nextCols);
                                }}
                                className="w-full py-1.5 text-center text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50/50 rounded-lg border border-dashed border-indigo-200 transition"
                              >
                                + Add Link to {col.title || "Column"}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Footer Socials Editor */}
                      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3.5 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <div>
                            <b className="block text-xs font-extrabold text-slate-800">
                              Social Media Badges
                            </b>
                            <span className="text-[10px] text-slate-500">
                              Edit badge icon, platform name & URL
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const nextSocials = [
                                ...footerSocials,
                                { platform: "Social", url: "https://", icon: "✦" },
                              ];
                              updateCurrent("footerSocials", nextSocials);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-indigo-700 transition"
                          >
                            <Plus size={12} /> Add Social
                          </button>
                        </div>

                        <div className="space-y-2">
                          {footerSocials.map((soc, sIdx) => (
                            <div
                              key={sIdx}
                              className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-slate-200"
                            >
                              <div className="w-11 shrink-0 flex flex-col items-center">
                                <label className="block text-[9px] text-slate-500 mb-0.5 text-center">Icon</label>
                                <button
                                  type="button"
                                  onClick={() => openIconPicker("footerSocial", sIdx, soc.icon, `Select Icon for ${soc.platform || "Social"}`)}
                                  className="h-8 w-8 rounded-lg bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 border border-indigo-200 grid place-items-center transition shadow-2xs group"
                                  title="Click to search & select React Icon"
                                >
                                  <DynamicIcon name={soc.icon || "✦"} size={16} />
                                </button>
                              </div>
                              <div className="w-24">
                                <label className="block text-[9px] text-slate-500 mb-0.5">Platform</label>
                                <input
                                  value={soc.platform}
                                  onChange={(e) => {
                                    const next = [...footerSocials];
                                    next[sIdx] = { ...next[sIdx], platform: e.target.value };
                                    updateCurrent("footerSocials", next);
                                  }}
                                  placeholder="Platform"
                                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold outline-none focus:border-indigo-500 focus:bg-white"
                                  title="Platform Name"
                                />
                              </div>
                              <div className="flex-1">
                                <label className="block text-[9px] text-slate-500 mb-0.5">Profile URL</label>
                                <input
                                  value={soc.url}
                                  onChange={(e) => {
                                    const next = [...footerSocials];
                                    next[sIdx] = { ...next[sIdx], url: e.target.value };
                                    updateCurrent("footerSocials", next);
                                  }}
                                  placeholder="https://..."
                                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-mono outline-none focus:border-indigo-500 focus:bg-white"
                                  title="Profile URL"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = footerSocials.filter((_, i) => i !== sIdx);
                                  updateCurrent("footerSocials", next);
                                }}
                                className="mt-3.5 p-1 text-slate-400 hover:text-rose-600 rounded transition"
                                title="Remove Social"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Quick 1-Click Brand Add */}
                        <div className="pt-1">
                          <label className="block text-[10px] text-slate-500 mb-1.5 font-semibold">
                            Quick Add Social Brand:
                          </label>
                          <div className="flex flex-wrap gap-1">
                            {[
                              { name: "Twitter / X", icon: "FaXTwitter", url: "https://twitter.com" },
                              { name: "LinkedIn", icon: "FaLinkedin", url: "https://linkedin.com" },
                              { name: "GitHub", icon: "FaGithub", url: "https://github.com" },
                              { name: "Instagram", icon: "FaInstagram", url: "https://instagram.com" },
                              { name: "YouTube", icon: "FaYoutube", url: "https://youtube.com" },
                              { name: "Facebook", icon: "FaFacebook", url: "https://facebook.com" },
                              { name: "Discord", icon: "FaDiscord", url: "https://discord.com" },
                              { name: "WhatsApp", icon: "FaWhatsapp", url: "https://whatsapp.com" },
                              { name: "Telegram", icon: "FaTelegram", url: "https://t.me" },
                              { name: "TikTok", icon: "FaTiktok", url: "https://tiktok.com" },
                            ].map((brand) => (
                              <button
                                key={brand.name}
                                type="button"
                                onClick={() => {
                                  const next = [
                                    ...footerSocials,
                                    { platform: brand.name, url: brand.url, icon: brand.icon },
                                  ];
                                  updateCurrent("footerSocials", next);
                                }}
                                className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 transition"
                              >
                                <DynamicIcon name={brand.icon} size={11} />
                                <span>{brand.name}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Universal Footer Sync to All Pages Card */}
                      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4 space-y-2.5 shadow-sm">
                        <div className="flex items-center gap-2">
                          <span className="grid h-6 w-6 place-items-center rounded-lg bg-indigo-600 text-white text-xs">
                            <RotateCcw size={13} />
                          </span>
                          <b className="text-xs font-extrabold text-slate-800">
                            Apply Footer to All Pages
                          </b>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Want this exact footer (with all your customized column links, text, logo styling, and colors) to appear consistently across every page on your website?
                        </p>
                        <button
                          type="button"
                          onClick={applyFullFooterToAllPages}
                          className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm hover:shadow transition flex items-center justify-center gap-2"
                        >
                          <Check size={14} /> Sync Complete Footer to All Pages
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Image Editing Feature */}
                {current.type === "Image" && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5 space-y-3">
                    <label className="block text-xs font-bold text-indigo-900">Change Image URL</label>
                    <input
                      value={current.imageUrl || ""}
                      onChange={(e) => updateCurrent("imageUrl", e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                    />

                    <div>
                      <label className="block text-xs font-bold text-indigo-900 mb-1">
                        Image Caption (Optional)
                      </label>
                      <input
                        value={current.caption || ""}
                        onChange={(e) => updateCurrent("caption", e.target.value)}
                        placeholder="e.g. Modern workstation studio setup"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-indigo-500"
                      />
                      <p className="mt-1 text-[10px] text-slate-400">
                        Displays as a neat italic caption directly under the photo.
                      </p>
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                        Or pick a stock photo preset:
                      </span>
                      <div className="grid grid-cols-1 gap-1.5">
                        {stockImages.map((img) => (
                          <button
                            key={img.label}
                            type="button"
                            onClick={() => updateCurrent("imageUrl", img.url)}
                            className="flex items-center gap-2 rounded-lg bg-white p-1.5 text-left border border-slate-200 hover:border-indigo-400 transition"
                          >
                            <img src={img.url} alt={img.label} className="h-6 w-9 rounded object-cover" />
                            <span className="text-[11px] font-bold text-slate-700 truncate">{img.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Video Editing Feature */}
                {current.type === "Video" && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5 space-y-3">
                    <label className="block text-xs font-bold text-indigo-900">Change Video URL</label>
                    <input
                      value={current.videoUrl || ""}
                      onChange={(e) => updateCurrent("videoUrl", e.target.value)}
                      placeholder="https://www.youtube.com/embed/..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                    />

                    <div>
                      <label className="block text-xs font-bold text-indigo-900 mb-1">
                        Video Caption (Optional)
                      </label>
                      <input
                        value={current.caption || ""}
                        onChange={(e) => updateCurrent("caption", e.target.value)}
                        placeholder="e.g. 2-minute overview video"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-indigo-500"
                      />
                      <p className="mt-1 text-[10px] text-slate-400">
                        Displays as a neat italic caption directly under the video player.
                      </p>
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                        Or pick a video preset:
                      </span>
                      <div className="space-y-1">
                        {stockVideos.map((vid) => (
                          <button
                            key={vid.label}
                            type="button"
                            onClick={() => updateCurrent("videoUrl", vid.url)}
                            className="flex w-full items-center gap-2 rounded-lg bg-white p-2 text-left border border-slate-200 hover:border-indigo-400 text-xs font-bold text-slate-700"
                          >
                            <Play size={12} className="text-indigo-600" />
                            <span>{vid.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Media Placement / Layout (Image or Video: Left, Center, Right) */}
                {(current.type === "Image" || current.type === "Video") && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-800">
                        {current.type} Placement / Layout
                      </label>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-md">
                        {current.mediaPosition === "left"
                          ? "Left Side"
                          : current.mediaPosition === "right"
                          ? "Right Side"
                          : "Centered"}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          updateCurrent({
                            mediaPosition: "left",
                            align: !current.align || current.align === "center" ? "left" : current.align,
                          });
                        }}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 transition text-center ${
                          current.mediaPosition === "left"
                            ? "border-indigo-600 bg-white text-indigo-700 shadow-xs ring-2 ring-indigo-500/20 font-bold"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                        title="Image/Video on Left, Text on Right"
                      >
                        <div className="flex items-center gap-1 w-full justify-center">
                          <span className="w-3.5 h-3.5 rounded bg-indigo-600 shrink-0" />
                          <span className="w-5 h-2 rounded-xs bg-slate-300" />
                        </div>
                        <span className="text-[11px] font-bold">Left</span>
                        <span className="text-[9px] text-slate-400">Media left</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          updateCurrent({
                            mediaPosition: "center",
                            align: "center",
                          });
                        }}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 transition text-center ${
                          !current.mediaPosition || current.mediaPosition === "center"
                            ? "border-indigo-600 bg-white text-indigo-700 shadow-xs ring-2 ring-indigo-500/20 font-bold"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                        title="Centered layout (Title above image, description below image)"
                      >
                        <div className="flex flex-col items-center gap-0.5 w-full justify-center">
                          <span className="w-4 h-1 rounded-xs bg-slate-400" />
                          <span className="w-5 h-2.5 rounded bg-indigo-600 my-0.5" />
                          <span className="w-4 h-1 rounded-xs bg-slate-400" />
                        </div>
                        <span className="text-[11px] font-bold">Center</span>
                        <span className="text-[9px] text-slate-400">Title top, desc below</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          updateCurrent({
                            mediaPosition: "right",
                            align: !current.align || current.align === "center" ? "left" : current.align,
                          });
                        }}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 transition text-center ${
                          current.mediaPosition === "right"
                            ? "border-indigo-600 bg-white text-indigo-700 shadow-xs ring-2 ring-indigo-500/20 font-bold"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                        title="Text on Left, Image/Video on Right"
                      >
                        <div className="flex items-center gap-1 w-full justify-center">
                          <span className="w-5 h-2 rounded-xs bg-slate-300" />
                          <span className="w-3.5 h-3.5 rounded bg-indigo-600 shrink-0" />
                        </div>
                        <span className="text-[11px] font-bold">Right</span>
                        <span className="text-[9px] text-slate-400">Media right</span>
                      </button>
                    </div>

                    {/* Shape / Aspect Ratio (Square vs Rectangle) */}
                    <div className="pt-3 border-t border-indigo-100">
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-[11px] font-bold text-slate-700">
                          {current.type} Shape & Proportions
                        </label>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                          {current.mediaShape === "square" ? "Square (1:1)" : "Rectangle (16:9)"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => updateCurrent("mediaShape", "rectangle")}
                          className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition ${
                            !current.mediaShape || current.mediaShape === "rectangle"
                              ? "border-indigo-600 bg-white text-indigo-700 shadow-2xs ring-2 ring-indigo-500/20"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <span className="w-5 h-3 rounded-xs border-2 border-current inline-block shrink-0" />
                          <span>Rectangle</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => updateCurrent("mediaShape", "square")}
                          className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition ${
                            current.mediaShape === "square"
                              ? "border-indigo-600 bg-white text-indigo-700 shadow-2xs ring-2 ring-indigo-500/20"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-xs border-2 border-current inline-block shrink-0" />
                          <span>Square (1:1)</span>
                        </button>
                      </div>
                      <p className="mt-1.5 text-[10px] text-slate-400">
                        Controls whether the media displays as a sleek square or a wide rectangle.
                      </p>
                    </div>
                  </div>
                )}

                {/* Button Editing (Hero, Button, Image, Video) */}
                {(current.type === "Hero" || current.type === "Button" || current.type === "Image" || current.type === "Video") && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700">
                        Action Button {(current.type === "Image" || current.type === "Video") && <span className="font-normal text-slate-400">(Optional)</span>}
                      </label>
                      {current.buttonText && (
                        <button
                          type="button"
                          onClick={() => {
                            updateCurrent("buttonText", "");
                            updateCurrent("buttonUrl", "");
                          }}
                          className="text-[10px] text-rose-600 hover:underline font-semibold"
                        >
                          Clear Button
                        </button>
                      )}
                    </div>
                    <div>
                      <input
                        value={current.buttonText || ""}
                        onChange={(e) => updateCurrent("buttonText", e.target.value)}
                        placeholder="e.g. Learn more, Explore now"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold outline-none focus:border-indigo-500"
                      />
                    </div>
                    {current.buttonText && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Button Link URL</label>
                        <input
                          value={current.buttonUrl || ""}
                          onChange={(e) => updateCurrent("buttonUrl", e.target.value)}
                          placeholder="/site/services or https://..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Table Editing Feature */}
                {current.type === "Table" && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Table Settings & Layout</span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                        {current.tableRows?.length || 0}R × {current.tableHeaders?.length || current.tableRows?.[0]?.length || 0}C
                      </span>
                    </div>

                    {/* Table Style Selector */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1.5">Table Theme</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: "striped", label: "Striped" },
                          { id: "clean", label: "Clean" },
                          { id: "bordered", label: "Bordered" },
                        ].map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => updateCurrent("tableStyle", st.id)}
                            className={`rounded-xl py-1.5 text-xs font-bold border transition ${
                              (current.tableStyle || "striped") === st.id
                                ? "border-indigo-600 bg-white text-indigo-700 shadow-2xs"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Add / Remove Rows and Columns Bar */}
                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-slate-600">Rows & Columns</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const cols = current.tableHeaders?.length || current.tableRows?.[0]?.length || 3;
                            const newRow = Array.from(
                              { length: cols },
                              (_, i) => `Row ${(current.tableRows?.length || 0) + 1} Cell ${i + 1}`
                            );
                            updateCurrent("tableRows", [...(current.tableRows || []), newRow]);
                          }}
                          className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 transition"
                        >
                          <Plus size={13} /> Add Row
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if ((current.tableRows?.length || 0) > 1) {
                              updateCurrent("tableRows", current.tableRows!.slice(0, -1));
                            }
                          }}
                          disabled={(current.tableRows?.length || 0) <= 1}
                          className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 transition"
                        >
                          <Trash2 size={12} /> Remove Row
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const nextIndex =
                              (current.tableHeaders?.length || current.tableRows?.[0]?.length || 0) + 1;
                            const newHeaders = current.tableHeaders
                              ? [...current.tableHeaders, `Header ${nextIndex}`]
                              : undefined;
                            const newRows = (current.tableRows || []).map((row, rIdx) => [
                              ...row,
                              `Cell ${rIdx + 1}.${nextIndex}`,
                            ]);
                            if (newHeaders) updateCurrent("tableHeaders", newHeaders);
                            updateCurrent("tableRows", newRows);
                          }}
                          className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 transition"
                        >
                          <Plus size={13} /> Add Col
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const cols = current.tableHeaders?.length || current.tableRows?.[0]?.length || 0;
                            if (cols > 1) {
                              if (current.tableHeaders) {
                                updateCurrent("tableHeaders", current.tableHeaders.slice(0, -1));
                              }
                              updateCurrent(
                                "tableRows",
                                (current.tableRows || []).map((r) => r.slice(0, -1))
                              );
                            }
                          }}
                          disabled={(current.tableHeaders?.length || current.tableRows?.[0]?.length || 0) <= 1}
                          className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 transition"
                        >
                          <Trash2 size={12} /> Remove Col
                        </button>
                      </div>
                    </div>

                    {/* Column Headers Inputs */}
                    {current.tableHeaders && current.tableHeaders.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <label className="block text-[11px] font-bold text-slate-600">Column Headers</label>
                        <div className="space-y-1">
                          {current.tableHeaders.map((h, i) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <span className="text-[10px] font-mono text-slate-400 w-12 shrink-0">Col {i + 1}</span>
                              <input
                                value={h}
                                onChange={(e) => {
                                  const updated = [...current.tableHeaders!];
                                  updated[i] = e.target.value;
                                  updateCurrent("tableHeaders", updated);
                                }}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold outline-none focus:border-indigo-500"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Table Row Cells Inputs */}
                    <div className="space-y-2 pt-1">
                      <label className="block text-[11px] font-bold text-slate-600">Edit Table Cells</label>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {current.tableRows?.map((row, rIdx) => (
                          <div
                            key={rIdx}
                            className="rounded-xl border border-slate-200 bg-white p-2.5 space-y-1.5 shadow-2xs"
                          >
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                              Row #{rIdx + 1}
                            </span>
                            <div className="space-y-1">
                              {row.map((cell, cIdx) => (
                                <div key={cIdx} className="flex items-center gap-1.5">
                                  <span className="text-[9px] font-medium text-slate-400 w-12 shrink-0 truncate">
                                    {current.tableHeaders?.[cIdx] || `C${cIdx + 1}`}
                                  </span>
                                  <input
                                    value={cell}
                                    onChange={(e) => {
                                      const updatedRows = (current.tableRows || []).map((r, ri) =>
                                        ri === rIdx ? r.map((c, ci) => (ci === cIdx ? e.target.value : c)) : r
                                      );
                                      updateCurrent("tableRows", updatedRows);
                                    }}
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-2 py-1 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Accordion / FAQ Editing Feature */}
                {current.type === "Accordion" && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Accordion Questions</span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                        {current.accordionItems?.length || 0} Questions
                      </span>
                    </div>

                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {current.accordionItems?.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2 shadow-2xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold text-indigo-700">
                              Question #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                if ((current.accordionItems?.length || 0) <= 1) return;
                                const updated = current.accordionItems!.filter((_, i) => i !== idx);
                                updateCurrent("accordionItems", updated);
                              }}
                              disabled={(current.accordionItems?.length || 0) <= 1}
                              className="rounded-lg p-1 text-slate-400 hover:text-rose-600 disabled:opacity-20 transition"
                              title="Delete question"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <input
                            value={item.title}
                            onChange={(e) => {
                              const updated = current.accordionItems!.map((it, i) =>
                                i === idx ? { ...it, title: e.target.value } : it
                              );
                              updateCurrent("accordionItems", updated);
                            }}
                            placeholder="Question headline..."
                            className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold outline-none focus:border-indigo-500"
                          />
                          <textarea
                            rows={2}
                            value={item.content}
                            onChange={(e) => {
                              const updated = current.accordionItems!.map((it, i) =>
                                i === idx ? { ...it, content: e.target.value } : it
                              );
                              updateCurrent("accordionItems", updated);
                            }}
                            placeholder="Answer text..."
                            className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-normal outline-none focus:border-indigo-500"
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nextNum = (current.accordionItems?.length || 0) + 1;
                        const updated = [
                          ...(current.accordionItems || []),
                          {
                            title: `Question ${nextNum}: How do I customize this?`,
                            content:
                              "Click on any question in the properties inspector to change the text and answer.",
                          },
                        ];
                        updateCurrent("accordionItems", updated);
                      }}
                      className="flex items-center justify-center gap-1.5 w-full rounded-xl border border-indigo-200 bg-white py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 transition shadow-2xs"
                    >
                      <Plus size={14} /> Add New Question
                    </button>
                  </div>
                )}

                {/* Form Editing Feature */}
                {current.type === "Form" && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Form Configuration</span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                        {current.formFields?.length || 0} Fields
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Submit Button Text
                      </label>
                      <input
                        value={current.formSubmitText || "Send Message"}
                        onChange={(e) => updateCurrent("formSubmitText", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Success Confirmation
                      </label>
                      <input
                        value={current.formSuccessMessage || "Thank you! Your message has been sent."}
                        onChange={(e) => updateCurrent("formSuccessMessage", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <label className="block text-[11px] font-bold text-slate-600">Form Fields</label>
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {current.formFields?.map((f, idx) => (
                          <div
                            key={f.id || idx}
                            className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2 shadow-2xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-extrabold text-indigo-700">
                                Field #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  if ((current.formFields?.length || 0) <= 1) return;
                                  const updated = current.formFields!.filter((_, i) => i !== idx);
                                  updateCurrent("formFields", updated);
                                }}
                                disabled={(current.formFields?.length || 0) <= 1}
                                className="rounded-lg p-1 text-slate-400 hover:text-rose-600 disabled:opacity-20 transition"
                                title="Delete field"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                            <input
                              value={f.label}
                              onChange={(e) => {
                                const updated = current.formFields!.map((it, i) =>
                                  i === idx ? { ...it, label: e.target.value } : it
                                );
                                updateCurrent("formFields", updated);
                              }}
                              placeholder="Field label..."
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={f.type}
                                onChange={(e) => {
                                  const updated = current.formFields!.map((it, i) =>
                                    i === idx ? { ...it, type: e.target.value as any } : it
                                  );
                                  updateCurrent("formFields", updated);
                                }}
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                              >
                                <option value="text">Text Input</option>
                                <option value="email">Email</option>
                                <option value="tel">Phone</option>
                                <option value="textarea">Multi-line Text</option>
                              </select>
                              <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={f.required}
                                  onChange={(e) => {
                                    const updated = current.formFields!.map((it, i) =>
                                      i === idx ? { ...it, required: e.target.checked } : it
                                    );
                                    updateCurrent("formFields", updated);
                                  }}
                                  className="rounded text-indigo-600"
                                />
                                <span>Required</span>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const nextNum = (current.formFields?.length || 0) + 1;
                          const updated = [
                            ...(current.formFields || []),
                            {
                              id: `field-${Date.now()}`,
                              label: `Custom Field ${nextNum}`,
                              type: "text" as const,
                              placeholder: "Enter value...",
                              required: false,
                            },
                          ];
                          updateCurrent("formFields", updated);
                        }}
                        className="flex items-center justify-center gap-1.5 w-full rounded-xl border border-indigo-200 bg-white py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 transition shadow-2xs"
                      >
                        <Plus size={14} /> Add Form Field
                      </button>
                    </div>
                  </div>
                )}

                {/* Icons Grid Editing Feature */}
                {current.type === "Icons" && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Icon Features Grid</span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                        {current.iconItems?.length || 0} Cards
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1.5">Columns Count</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[2, 3, 4].map((col) => (
                          <button
                            key={col}
                            type="button"
                            onClick={() => updateCurrent("iconColumns", col)}
                            className={`rounded-xl py-1.5 text-xs font-bold border transition ${
                              (current.iconColumns || 3) === col
                                ? "border-indigo-600 bg-white text-indigo-700 shadow-2xs"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {col} Cols
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <label className="block text-[11px] font-bold text-slate-600">Feature Cards</label>
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {current.iconItems?.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2 shadow-2xs"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openIconPicker("iconItem", idx, item.icon, `Select Icon for Card #${idx + 1}`)}
                                  className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white transition shadow-2xs"
                                  title="Click to search and choose React Icon"
                                >
                                  <DynamicIcon name={item.icon || "✦"} size={16} />
                                </button>
                                <span className="text-[11px] font-extrabold text-slate-800">Card #{idx + 1}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openIconPicker("iconItem", idx, item.icon, `Select Icon for Card #${idx + 1}`)}
                                  className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold text-indigo-600 hover:bg-indigo-50 border border-indigo-200 transition"
                                >
                                  <Search size={11} /> Choose Icon
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if ((current.iconItems?.length || 0) <= 1) return;
                                    const updated = current.iconItems!.filter((_, i) => i !== idx);
                                    updateCurrent("iconItems", updated);
                                  }}
                                  disabled={(current.iconItems?.length || 0) <= 1}
                                  className="rounded-lg p-1 text-slate-400 hover:text-rose-600 disabled:opacity-20 transition"
                                  title="Delete card"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>

                            {/* Quick React Icon Presets */}
                            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
                              {[
                                "FaBolt",
                                "FaShieldHalved",
                                "FaRocket",
                                "FaLightbulb",
                                "FaBullseye",
                                "FaGem",
                                "FaTrophy",
                                "FaStar",
                                "FaChartLine",
                                "FaLock",
                                "FaCloud",
                                "FaCode",
                                "FaMicrochip",
                                "FaUsers",
                                "FaGlobe",
                                "FaMobileScreen",
                              ].map((icId) => (
                                <button
                                  key={icId}
                                  type="button"
                                  onClick={() => {
                                    const updated = current.iconItems!.map((it, i) =>
                                      i === idx ? { ...it, icon: icId } : it
                                    );
                                    updateCurrent("iconItems", updated);
                                  }}
                                  className={`h-7 w-7 rounded-lg border text-xs grid place-items-center shrink-0 transition ${
                                    item.icon === icId
                                      ? "border-indigo-600 bg-indigo-600 text-white shadow-2xs"
                                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50"
                                  }`}
                                  title={icId}
                                >
                                  <DynamicIcon name={icId} size={13} />
                                </button>
                              ))}
                            </div>

                            <input
                              value={item.title}
                              onChange={(e) => {
                                const updated = current.iconItems!.map((it, i) =>
                                  i === idx ? { ...it, title: e.target.value } : it
                                );
                                updateCurrent("iconItems", updated);
                              }}
                              placeholder="Feature title..."
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold"
                            />
                            <textarea
                              rows={2}
                              value={item.desc}
                              onChange={(e) => {
                                const updated = current.iconItems!.map((it, i) =>
                                  i === idx ? { ...it, desc: e.target.value } : it
                                );
                                updateCurrent("iconItems", updated);
                              }}
                              placeholder="Description..."
                              className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                            />
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const nextNum = (current.iconItems?.length || 0) + 1;
                          const updated = [
                            ...(current.iconItems || []),
                            {
                              icon: "✨",
                              title: `Feature ${nextNum}`,
                              desc: "Concise benefit or capability explanation.",
                            },
                          ];
                          updateCurrent("iconItems", updated);
                        }}
                        className="flex items-center justify-center gap-1.5 w-full rounded-xl border border-indigo-200 bg-white py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 transition shadow-2xs"
                      >
                        <Plus size={14} /> Add Icon Card
                      </button>
                    </div>
                  </div>
                )}

                {/* Alignment */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-800">Text & Content Alignment</label>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                      {current.align === "left" ? "Left Aligned" : current.align === "right" ? "Right Aligned" : "Centered"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
                    {[
                      { id: "left", Icon: AlignLeft, label: "Left" },
                      { id: "center", Icon: AlignCenter, label: "Center" },
                      { id: "right", Icon: AlignRight, label: "Right" },
                    ].map(({ id, Icon, label }) => {
                      const isActive = current.align === id || (!current.align && id === "center");
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => updateCurrent("align", id)}
                          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition text-xs font-bold ${
                            isActive
                              ? "bg-indigo-600 text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          <Icon size={14} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Controls headline, paragraph, and button horizontal positioning.
                  </p>
                </div>

                {/* Background Color & Gradient Studio (From, Via, To) */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-800">
                      Background Color & Gradient
                    </label>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                      {current.useGradient ? "Gradient (From-Via-To)" : "Solid Color"}
                    </span>
                  </div>

                  {/* Mode Toggle: Solid vs Gradient */}
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => updateCurrent("useGradient", false)}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        !current.useGradient
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Solid Color
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrent({
                          useGradient: true,
                          gradientFrom: current.gradientFrom || current.background || "#0c1222",
                          gradientTo: current.gradientTo || "#1e1b4b",
                          gradientDirection: current.gradientDirection || "to-br",
                        })
                      }
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        current.useGradient
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Gradient (From-Via-To)
                    </button>
                  </div>

                  {!current.useGradient ? (
                    <div>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={current.background}
                          onChange={(e) => updateCurrent("background", e.target.value)}
                          className="h-10 w-14 cursor-pointer rounded-xl border border-slate-200 p-0.5 shadow-2xs"
                        />
                        <div className="flex-1">
                          <input
                            type="text"
                            value={current.background}
                            onChange={(e) => updateCurrent("background", e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3 py-1.5 font-mono text-xs font-bold outline-none focus:border-indigo-500 bg-white"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto pb-1">
                        {["#0c1222", "#0f172a", "#1e1b4b", "#ffffff", "#f8fafc", "#f1f5f9", "#4f46e5", "#059669"].map(
                          (c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => updateCurrent("background", c)}
                              style={{ backgroundColor: c }}
                              className="h-6 w-6 rounded-lg border border-black/10 shrink-0 shadow-2xs hover:scale-110 transition"
                              title={c}
                            />
                          )
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      {/* Live Gradient Swatch Preview */}
                      <div
                        style={{ background: getBlockBackgroundStyle(current) }}
                        className="h-9 w-full rounded-xl border border-black/15 shadow-inner"
                      />

                      {/* FROM Color */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-700 w-12">From:</span>
                        <input
                          type="color"
                          value={current.gradientFrom || "#0c1222"}
                          onChange={(e) => updateCurrent("gradientFrom", e.target.value)}
                          className="h-8 w-10 cursor-pointer rounded-lg border border-slate-200 p-0.5 shadow-2xs"
                        />
                        <input
                          type="text"
                          value={current.gradientFrom || "#0c1222"}
                          onChange={(e) => updateCurrent("gradientFrom", e.target.value)}
                          className="flex-1 rounded-xl border border-slate-200 px-2.5 py-1 font-mono text-xs font-semibold bg-white outline-none focus:border-indigo-500"
                        />
                      </div>

                      {/* VIA Color (Optional) */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-700 w-12">Via:</span>
                        <input
                          type="color"
                          value={current.gradientVia || "#1e1b4b"}
                          onChange={(e) => updateCurrent("gradientVia", e.target.value)}
                          className="h-8 w-10 cursor-pointer rounded-lg border border-slate-200 p-0.5 shadow-2xs"
                        />
                        <input
                          type="text"
                          placeholder="Optional (leave empty for 2 colors)"
                          value={current.gradientVia || ""}
                          onChange={(e) => updateCurrent("gradientVia", e.target.value)}
                          className="flex-1 rounded-xl border border-slate-200 px-2.5 py-1 font-mono text-xs font-semibold bg-white outline-none focus:border-indigo-500"
                        />
                        {current.gradientVia && (
                          <button
                            type="button"
                            onClick={() => updateCurrent("gradientVia", "")}
                            className="text-[10px] text-rose-500 hover:underline font-bold"
                            title="Remove Via color"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {/* TO Color */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-700 w-12">To:</span>
                        <input
                          type="color"
                          value={current.gradientTo || "#4338ca"}
                          onChange={(e) => updateCurrent("gradientTo", e.target.value)}
                          className="h-8 w-10 cursor-pointer rounded-lg border border-slate-200 p-0.5 shadow-2xs"
                        />
                        <input
                          type="text"
                          value={current.gradientTo || "#4338ca"}
                          onChange={(e) => updateCurrent("gradientTo", e.target.value)}
                          className="flex-1 rounded-xl border border-slate-200 px-2.5 py-1 font-mono text-xs font-semibold bg-white outline-none focus:border-indigo-500"
                        />
                      </div>

                      {/* Direction selector */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Gradient Flow Direction
                        </label>
                        <div className="grid grid-cols-5 gap-1">
                          {[
                            { id: "to-r", label: "→ Right" },
                            { id: "to-br", label: "↘ Diagonal" },
                            { id: "to-b", label: "↓ Down" },
                            { id: "to-tr", label: "↗ Up-Right" },
                            { id: "to-bl", label: "↙ Down-Left" },
                          ].map((dir) => (
                            <button
                              key={dir.id}
                              type="button"
                              onClick={() => updateCurrent("gradientDirection", dir.id)}
                              className={`rounded-lg py-1.5 text-[10px] font-bold border transition ${
                                (current.gradientDirection || "to-br") === dir.id
                                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                              }`}
                            >
                              {dir.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Designer Presets */}
                      <div className="pt-2 border-t border-slate-200">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                          Curated Gradient Presets:
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            {
                              name: "Midnight Indigo",
                              from: "#0c1222",
                              via: "",
                              to: "#1e1b4b",
                              dir: "to-br",
                            },
                            {
                              name: "Deep Violet",
                              from: "#09090b",
                              via: "#2e1065",
                              to: "#4c1d95",
                              dir: "to-br",
                            },
                            {
                              name: "Sunset Ember",
                              from: "#18181b",
                              via: "#451a03",
                              to: "#7c2d12",
                              dir: "to-br",
                            },
                            {
                              name: "Emerald Glow",
                              from: "#022c22",
                              via: "#064e3b",
                              to: "#047857",
                              dir: "to-br",
                            },
                            {
                              name: "Ocean Horizon",
                              from: "#082f49",
                              via: "#0c4a6e",
                              to: "#0284c7",
                              dir: "to-r",
                            },
                            {
                              name: "Charcoal Minimal",
                              from: "#18181b",
                              via: "",
                              to: "#27272a",
                              dir: "to-b",
                            },
                            {
                              name: "Rose Glow",
                              from: "#fff1f2",
                              via: "#ffe4e6",
                              to: "#fecdd3",
                              dir: "to-br",
                            },
                            {
                              name: "Frost Clean",
                              from: "#ffffff",
                              via: "#f8fafc",
                              to: "#f1f5f9",
                              dir: "to-b",
                            },
                          ].map((p) => (
                            <button
                              key={p.name}
                              type="button"
                              onClick={() =>
                                updateCurrent({
                                  useGradient: true,
                                  gradientFrom: p.from,
                                  gradientVia: p.via,
                                  gradientTo: p.to,
                                  gradientDirection: p.dir as any,
                                })
                              }
                              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5 text-left hover:border-indigo-400 transition"
                            >
                              <div
                                style={{
                                  background: p.via
                                    ? `linear-gradient(135deg, ${p.from}, ${p.via}, ${p.to})`
                                    : `linear-gradient(135deg, ${p.from}, ${p.to})`,
                                }}
                                className="h-4 w-4 rounded-full border border-black/10 shrink-0"
                              />
                              <span className="text-[10px] font-bold text-slate-700 truncate">{p.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Text Color */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Text & Headline Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={current.color}
                      onChange={(e) => updateCurrent("color", e.target.value)}
                      className="h-10 w-14 cursor-pointer rounded-xl border border-slate-200 p-0.5 shadow-2xs"
                    />
                    <input
                      type="text"
                      value={current.color}
                      onChange={(e) => updateCurrent("color", e.target.value)}
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 font-mono text-xs font-bold outline-none focus:border-indigo-500 bg-white"
                    />
                  </div>
                </div>

                {/* Spacing & Font Size Sliders */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                    <span>Padding</span>
                    <span className="text-slate-400 font-mono">{current.padding}px</span>
                  </div>
                  <input
                    type="range"
                    min="16"
                    max="120"
                    value={current.padding}
                    onChange={(e) => updateCurrent("padding", Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                    <span>Font Size</span>
                    <span className="text-slate-400 font-mono">{current.fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="16"
                    max="64"
                    value={current.fontSize}
                    onChange={(e) => updateCurrent("fontSize", Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Actions */}
                <div className="border-t border-slate-100 pt-5 space-y-2.5">
                  <div className="flex gap-2">
                    <button
                      onClick={() => moveCurrent("up")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                    >
                      <ArrowUp size={14} /> Move Up
                    </button>
                    <button
                      onClick={() => moveCurrent("down")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                    >
                      <ArrowDown size={14} /> Move Down
                    </button>
                  </div>

                  <button
                    onClick={duplicateCurrent}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Copy size={14} /> Duplicate Block
                  </button>

                  <button
                    onClick={deleteCurrent}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-100 transition"
                  >
                    <Trash2 size={14} /> Delete Block
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-8 text-center text-xs text-slate-400 font-medium">
                Select an element on the canvas to edit its text, images, or video.
              </p>
            )}
          </aside>
          )}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeDragItem?.type === "new" ? (
            <div className="flex items-center gap-3 rounded-2xl border-2 border-indigo-500 bg-white p-4 shadow-2xl scale-105 pointer-events-none opacity-95">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-md">
                <LayoutTemplate size={20} />
              </div>
              <div>
                <b className="text-xs font-extrabold text-slate-900">{activeDragItem.blockType} Block</b>
                <p className="text-[10px] text-indigo-600 font-semibold">Drop anywhere on page to insert</p>
              </div>
            </div>
          ) : activeDragId ? (
            <div className="flex items-center gap-2.5 rounded-2xl border-2 border-indigo-600 bg-slate-900 px-4 py-2.5 text-white shadow-2xl backdrop-blur-md pointer-events-none opacity-95">
              <GripVertical size={16} className="text-indigo-400" />
              <div>
                <b className="text-xs font-bold uppercase tracking-wider block">
                  Reordering Section
                </b>
                <span className="text-[11px] text-slate-300">
                  {blocks.find((b) => b.id === activeDragId.replace(/^sidebar-/, ""))?.title || "Section"}
                </span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Full Screen Live Preview Modal */}
      {fullPreviewModal && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between border-b border-slate-800 px-6 text-white">
            <div className="flex items-center gap-3">
              <b className="text-sm font-extrabold tracking-tight">
                Preview: {activePage.title} — {settings.title}
              </b>
              <span className="hidden sm:inline-flex rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-bold text-emerald-300">
                Interactive Preview
              </span>
            </div>

            {/* Device Switcher inside Full Preview */}
            <div className="flex items-center rounded-xl border border-slate-800 bg-slate-900 p-1">
              {[
                { n: "Desktop", I: Monitor, badge: "100%" },
                { n: "Tablet", I: Tablet, badge: "768px" },
                { n: "Mobile", I: Smartphone, badge: "390px" },
              ].map(({ n, I, badge }) => (
                <button
                  key={n}
                  onClick={() => setDevice(n as any)}
                  title={`${n} preview (${badge})`}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    device === n
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <I size={14} />
                  <span className="hidden sm:inline">{n}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/site/${activeSlug}`}
                target="_blank"
                className="hidden sm:flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-indigo-500"
              >
                <ExternalLink size={14} /> View Live URL
              </Link>
              <button
                onClick={() => setFullPreviewModal(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center">
            <div
              style={
                device === "Mobile"
                  ? { width: "390px", height: "820px", maxWidth: "calc(100vw - 32px)", maxHeight: "90vh" }
                  : device === "Tablet"
                  ? { width: "768px", height: "100%", maxWidth: "100%" }
                  : { width: "100%", height: "100%", maxWidth: "1120px" }
              }
              className={`overflow-hidden bg-white shadow-2xl transition-all duration-300 ${
                device === "Mobile"
                  ? "rounded-[46px] border-[10px] border-slate-900 ring-1 ring-slate-800 flex flex-col"
                  : device === "Tablet"
                  ? "rounded-3xl border-4 border-slate-700 h-full w-full max-w-3xl"
                  : "rounded-3xl h-full w-full max-w-5xl"
              }`}
            >
              {device === "Mobile" && (
                <div className="w-full bg-slate-900 pt-2.5 pb-2 flex items-center justify-between px-6 text-[11px] font-bold text-white select-none shrink-0">
                  <span className="tracking-tight text-[11px] font-mono">9:41</span>
                  <div className="h-4 w-24 rounded-full bg-black flex items-center justify-center gap-1.5 shadow-inner">
                    <span className="h-2 w-2 rounded-full bg-[#1e293b]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#334155]" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] opacity-90">
                    <span>5G</span>
                    <div className="w-4 h-2 border border-white/70 rounded-xs p-0.5">
                      <div className="h-full bg-white rounded-2xs" />
                    </div>
                  </div>
                </div>
              )}
              <iframe
                title="Full Preview"
                srcDoc={mode === "code" ? codeHtml : generatedHtml}
                sandbox="allow-scripts allow-same-origin allow-top-navigation allow-forms allow-popups"
                className="flex-1 w-full border-0"
              />
              {device === "Mobile" && (
                <div className="w-full bg-slate-900 py-2 flex justify-center items-center select-none rounded-b-[36px] shrink-0">
                  <div className="h-1 w-32 rounded-full bg-white/40" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add New Page Modal */}
      {addPageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Add New Page</h3>
                <p className="text-xs text-slate-400 mt-0.5">Create a new page on {settings.title}</p>
              </div>
              <button
                onClick={() => setAddPageModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddPage} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">Page Title</label>
                <input
                  autoFocus
                  required
                  value={newPageTitleInput}
                  onChange={(e) => setNewPageTitleInput(e.target.value)}
                  placeholder="e.g. Portfolio, FAQ, Case Studies"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                />
              </div>

              <div className="mt-8 flex justify-end gap-2.5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setAddPageModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500"
                >
                  Create & open page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Website Title Modal */}
      {editingTitleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Change Website Title</h3>
                <p className="text-xs text-slate-400 mt-0.5">Updates public header and live site title</p>
              </div>
              <button
                onClick={() => setEditingTitleModal(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveWebsiteTitle} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">Website Title</label>
                <input
                  autoFocus
                  required
                  value={websiteTitleInput}
                  onChange={(e) => setWebsiteTitleInput(e.target.value)}
                  placeholder="e.g. Apex Studio"
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                />
              </div>

              <div className="mt-8 flex justify-end gap-2.5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setEditingTitleModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500"
                >
                  Save Title
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Essential Configuration Dialog Before Adding Table / Accordion / Form / Icons */}
      {configModalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl animate-in zoom-in-95 duration-150 my-8 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                  {configModalType === "Table" && <TableIcon size={20} />}
                  {configModalType === "Accordion" && <HelpCircle size={20} />}
                  {configModalType === "Form" && <Send size={20} />}
                  {configModalType === "Icons" && <Sparkles size={20} />}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                    {configModalType === "Table" && "Configure New Data Table"}
                    {configModalType === "Accordion" && "Configure Accordion / FAQ"}
                    {configModalType === "Form" && "Configure Contact / Lead Form"}
                    {configModalType === "Icons" && "Configure Icon Features Grid"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Customize essential options before adding to '{activePage.title}'
                  </p>
                </div>
              </div>
              <button
                onClick={() => setConfigModalType(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Table Configuration Form */}
            {configModalType === "Table" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleConfirmInsertTable();
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700">Table Section Title</label>
                  <input
                    value={tableConfigTitle}
                    onChange={(e) => setTableConfigTitle(e.target.value)}
                    placeholder="e.g. Plan Specifications & Metrics"
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-bold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Description / Subtitle</label>
                  <input
                    value={tableConfigText}
                    onChange={(e) => setTableConfigText(e.target.value)}
                    placeholder="Brief overview of table contents..."
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Columns Count */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Columns: <span className="text-indigo-600 font-extrabold">{tableConfigCols}</span>
                    </label>
                    <div className="flex gap-1">
                      {[2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setTableConfigCols(num)}
                          className={`flex-1 rounded-xl py-2 text-xs font-extrabold border transition ${
                            tableConfigCols === num
                              ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Rows Count */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Rows: <span className="text-indigo-600 font-extrabold">{tableConfigRows}</span>
                    </label>
                    <div className="flex gap-1">
                      {[2, 3, 4, 5, 6].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setTableConfigRows(num)}
                          className={`flex-1 rounded-xl py-2 text-xs font-extrabold border transition ${
                            tableConfigRows === num
                              ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  {/* Header Row Toggle */}
                  <label className="flex items-center gap-2.5 rounded-2xl border border-slate-200 p-3 cursor-pointer hover:bg-slate-50 transition">
                    <input
                      type="checkbox"
                      checked={tableConfigHasHeader}
                      onChange={(e) => setTableConfigHasHeader(e.target.checked)}
                      className="h-4 w-4 rounded text-indigo-600 accent-indigo-600"
                    />
                    <div>
                      <span className="block text-xs font-bold text-slate-800">Include Header</span>
                      <span className="text-[10px] text-slate-400">Bold column titles</span>
                    </div>
                  </label>

                  {/* Table Style */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Table Style</label>
                    <select
                      value={tableConfigStyle}
                      onChange={(e) => setTableConfigStyle(e.target.value as any)}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-bold outline-none focus:border-indigo-500"
                    >
                      <option value="striped">Striped Rows</option>
                      <option value="clean">Clean Minimal</option>
                      <option value="bordered">Full Borders</option>
                    </select>
                  </div>
                </div>

                <div className="mt-7 flex justify-end gap-2.5 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => setConfigModalType(null)}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500"
                  >
                    <Plus size={15} /> Insert Table ({tableConfigRows}×{tableConfigCols})
                  </button>
                </div>
              </form>
            )}

            {/* Accordion Configuration Form */}
            {configModalType === "Accordion" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleConfirmInsertAccordion();
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700">Accordion Section Title</label>
                  <input
                    value={accordionConfigTitle}
                    onChange={(e) => setAccordionConfigTitle(e.target.value)}
                    placeholder="e.g. Frequently Asked Questions"
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-bold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Description / Subtitle</label>
                  <input
                    value={accordionConfigText}
                    onChange={(e) => setAccordionConfigText(e.target.value)}
                    placeholder="Brief overview above questions..."
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Number of Questions: <span className="text-indigo-600 font-extrabold">{accordionConfigCount}</span>
                  </label>
                  <div className="flex gap-2">
                    {[2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setAccordionConfigCount(num)}
                        className={`flex-1 rounded-xl py-2 text-xs font-extrabold border transition ${
                          accordionConfigCount === num
                            ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                        }`}
                      >
                        {num} FAQs
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-7 flex justify-end gap-2.5 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => setConfigModalType(null)}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500"
                  >
                    <Plus size={15} /> Insert Accordion ({accordionConfigCount} Items)
                  </button>
                </div>
              </form>
            )}

            {/* Form Configuration Dialog */}
            {configModalType === "Form" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleConfirmInsertForm();
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700">Form Title</label>
                  <input
                    value={formConfigTitle}
                    onChange={(e) => setFormConfigTitle(e.target.value)}
                    placeholder="e.g. Send us a message"
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-bold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Subtitle / Instruction</label>
                  <input
                    value={formConfigText}
                    onChange={(e) => setFormConfigText(e.target.value)}
                    placeholder="e.g. Fill in the fields below and we'll reply promptly."
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Form Template Preset</label>
                  <div className="space-y-1.5">
                    {[
                      { id: "contact", label: "Contact Form", desc: "Full Name, Email, Subject, Message" },
                      { id: "newsletter", label: "Lead Capture / Newsletter", desc: "Full Name & Email Address only" },
                      { id: "inquiry", label: "Project Inquiry / Quote", desc: "Name, Email, Phone, Project Details" },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setFormConfigPreset(p.id as any)}
                        className={`w-full text-left rounded-2xl border p-3 transition ${
                          formConfigPreset === p.id
                            ? "border-indigo-600 bg-indigo-50/70 shadow-xs ring-2 ring-indigo-500/20"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <b className="block text-xs font-bold text-slate-800">{p.label}</b>
                        <span className="text-[11px] text-slate-500">{p.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Submit Button Text</label>
                  <input
                    value={formConfigButton}
                    onChange={(e) => setFormConfigButton(e.target.value)}
                    placeholder="e.g. Send Message, Join Waitlist"
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-bold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div className="mt-7 flex justify-end gap-2.5 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => setConfigModalType(null)}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500"
                  >
                    <Plus size={15} /> Insert Form
                  </button>
                </div>
              </form>
            )}

            {/* Icons Configuration Dialog */}
            {configModalType === "Icons" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleConfirmInsertIcons();
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700">Section Title</label>
                  <input
                    value={iconsConfigTitle}
                    onChange={(e) => setIconsConfigTitle(e.target.value)}
                    placeholder="e.g. Key Advantages & Capabilities"
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-bold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Subtitle / Description</label>
                  <input
                    value={iconsConfigText}
                    onChange={(e) => setIconsConfigText(e.target.value)}
                    placeholder="Brief intro for your icon feature cards..."
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Card Count: <span className="text-indigo-600 font-extrabold">{iconsConfigCount}</span>
                    </label>
                    <div className="flex gap-1.5">
                      {[2, 3, 4, 6].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setIconsConfigCount(num)}
                          className={`flex-1 rounded-xl py-2 text-xs font-extrabold border transition ${
                            iconsConfigCount === num
                              ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Columns: <span className="text-indigo-600 font-extrabold">{iconsConfigCols} Cols</span>
                    </label>
                    <div className="flex gap-1.5">
                      {[2, 3, 4].map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setIconsConfigCols(col as any)}
                          className={`flex-1 rounded-xl py-2 text-xs font-extrabold border transition ${
                            iconsConfigCols === col
                              ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex justify-end gap-2.5 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => setConfigModalType(null)}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500"
                  >
                    <Plus size={15} /> Insert {iconsConfigCount} Icon Cards
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Searchable React Icons Picker Modal */}
      <IconPickerModal
        isOpen={iconPickerOpen}
        onClose={() => setIconPickerOpen(false)}
        onSelect={handleIconPicked}
        currentIcon={iconPickerTarget?.currentVal || ""}
        title={iconPickerTarget?.title || "Choose React Icon"}
      />
    </main>
  );
}
