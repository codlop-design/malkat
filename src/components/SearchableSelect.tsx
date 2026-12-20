"use client";

import { Check, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/src/lib/utils";

export type SearchableSelectOption = {
  value: string;
  label: string;
};

type SearchableSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SearchableSelectOption[];
  allLabel: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  triggerClassName?: string;
  ariaLabel?: string;
};

export default function SearchableSelect({
  value,
  onChange,
  options,
  allLabel,
  searchPlaceholder = "ابحث...",
  emptyLabel = "لا توجد نتائج مطابقة",
  disabled = false,
  triggerClassName,
  ariaLabel,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const timer = requestAnimationFrame(() => inputRef.current?.focus());
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(timer);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function selectValue(nextValue: string) {
    onChange(nextValue);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-12 w-full items-center justify-between gap-2 rounded-xl border border-[#bdc9c6] bg-[#f0f5f2] px-3 text-right text-sm text-[#181d1c] outline-none transition focus:border-[#00655c] focus:ring-2 focus:ring-[#00655c]/15 disabled:cursor-not-allowed disabled:opacity-60",
          triggerClassName,
        )}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : allLabel}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-[#53605d] transition-transform",
            open ? "rotate-180" : "",
          )}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute inset-x-0 top-[calc(100%+4px)] z-50 overflow-hidden rounded-xl border border-[#bdc9c6] bg-white shadow-lg"
        >
          <div className="border-b border-[#e4ebe8] p-2">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute right-2.5 size-4 text-[#687371]"
                aria-hidden
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-9 w-full rounded-lg border border-[#d4dfdc] bg-[#f7faf9] pr-8 pl-7 text-right text-xs text-[#181d1c] outline-none focus:border-[#00655c]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="مسح البحث"
                  className="absolute left-2 text-[#687371] hover:text-[#181d1c]"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              ) : null}
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto py-1 text-right text-sm">
            {!query.trim() ? (
              <button
                type="button"
                role="option"
                aria-selected={value === ""}
                onClick={() => selectValue("")}
                className={cn(
                  "flex w-full items-center justify-between gap-2 px-3 py-2 text-right transition hover:bg-[#f0f5f2]",
                  value === "" ? "bg-[#f0f5f2] font-semibold text-[#00655c]" : "text-[#181d1c]",
                )}
              >
                <span className="truncate">{allLabel}</span>
                {value === "" ? <Check className="size-4 shrink-0 text-[#00655c]" aria-hidden /> : null}
              </button>
            ) : null}

            {filteredOptions.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-[#687371]">
                {emptyLabel}
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => selectValue(opt.value)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 px-3 py-2 text-right transition hover:bg-[#f0f5f2]",
                      isSelected
                        ? "bg-[#f0f5f2] font-semibold text-[#00655c]"
                        : "text-[#181d1c]",
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected ? (
                      <Check className="size-4 shrink-0 text-[#00655c]" aria-hidden />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
