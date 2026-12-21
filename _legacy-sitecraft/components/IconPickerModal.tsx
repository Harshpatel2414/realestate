"use client";

import React, { useState, useMemo } from "react";
import {
  ICON_CATALOG,
  ICON_CATEGORIES,
  IconItem,
  findIcon,
} from "@/lib/iconRegistry";
import { Search, X, Check, Sparkles } from "lucide-react";

export interface IconPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (iconId: string) => void;
  currentIcon?: string;
  title?: string;
  subtitle?: string;
}

export default function IconPickerModal({
  isOpen,
  onClose,
  onSelect,
  currentIcon = "",
  title = "Choose React Icon",
  subtitle = "Search and select from hundreds of modern vector icons",
}: IconPickerModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [customEmojiInput, setCustomEmojiInput] = useState("");

  const filteredIcons = useMemo(() => {
    let list = ICON_CATALOG;

    if (selectedCategory !== "All") {
      list = list.filter((i) => i.category === selectedCategory);
    }

    if (searchTerm.trim() !== "") {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(
        (i) =>
          i.id.toLowerCase().includes(q) ||
          i.name.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          i.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    }

    return list;
  }, [searchTerm, selectedCategory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[88dvh] my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 sm:px-6 py-4 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
              <Sparkles size={18} />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                {title}
              </h3>
              <p className="text-xs text-slate-500 font-medium">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar & Categories */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-white space-y-3">
          {/* Search Input */}
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              autoFocus
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search icons by name, keyword or brand (e.g. twitter, rocket, shield, check, cart)..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-10 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {ICON_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-xl font-bold text-xs transition shrink-0 ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Icon Results Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-50/40">
          <div className="flex items-center justify-between mb-3 text-[11px] text-slate-500 font-semibold px-1">
            <span>
              Showing {filteredIcons.length} icon{filteredIcons.length !== 1 ? "s" : ""}
            </span>
            {currentIcon && (
              <span className="text-indigo-600 font-bold flex items-center gap-1">
                Current: <code className="bg-indigo-50 px-1.5 py-0.5 rounded text-[10px]">{currentIcon}</code>
              </span>
            )}
          </div>

          {filteredIcons.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 sm:gap-2.5">
              {filteredIcons.map((icon) => {
                const Comp = icon.Component;
                const isSelected =
                  currentIcon.toLowerCase() === icon.id.toLowerCase();

                return (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => {
                      onSelect(icon.id);
                      onClose();
                    }}
                    className={`group relative flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-500/30 shadow-xs"
                        : "border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/30 hover:shadow-xs"
                    }`}
                    title={`${icon.name} (${icon.id})`}
                  >
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 grid h-4 w-4 place-items-center rounded-full bg-indigo-600 text-white text-[9px]">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}

                    <div className="grid h-10 w-10 place-items-center rounded-xl text-slate-700 group-hover:text-indigo-600 group-hover:scale-110 transition-transform duration-150">
                      <Comp size={24} />
                    </div>

                    <span className="mt-1 text-[11px] font-bold text-slate-800 line-clamp-1 w-full truncate">
                      {icon.name}
                    </span>
                    <span className="font-mono text-[9px] text-slate-400 group-hover:text-indigo-500 line-clamp-1 truncate">
                      {icon.id}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400">
              <Search size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-extrabold text-slate-700">No icons match your search</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                Try searching for broader keywords like "social", "phone", "chart", or "star".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All");
                }}
                className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
              >
                Clear search and filters
              </button>
            </div>
          )}
        </div>

        {/* Custom Character / Emoji Bar */}
        <div className="border-t border-slate-100 p-3 sm:p-4 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-600 shrink-0">
              Or custom symbol:
            </span>
            <input
              type="text"
              value={customEmojiInput}
              onChange={(e) => setCustomEmojiInput(e.target.value)}
              placeholder="e.g. ✦, ⚡, ★, 🏢"
              className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold outline-none focus:border-indigo-500 focus:bg-white text-center"
            />
            {customEmojiInput && (
              <button
                type="button"
                onClick={() => {
                  if (customEmojiInput.trim()) {
                    onSelect(customEmojiInput.trim());
                    onClose();
                  }
                }}
                className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition"
              >
                Use Symbol
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

