import {
  Pill,
  Droplets,
  Leaf,
  Sparkles,
  BriefcaseMedical,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type {
  HomeCategory,
  CategoryColor,
  CategoryIcon,
} from "../types/home.types";

interface HomeCategoryCardProps {
  category: HomeCategory;
  selected?: boolean;
  onClick: () => void;
}

const categoryIcons: Record<CategoryIcon, LucideIcon> = {
  pill: Pill,
  droplets: Droplets,
  leaf: Leaf,
  sparkles: Sparkles,
  medical: BriefcaseMedical,
  grid: LayoutGrid,
};

const categoryColors: Record<CategoryColor, string> = {
  sky: `
    bg-sky-100 text-sky-600
    dark:bg-sky-950/70 dark:text-sky-400
  `,
  purple: `
    bg-purple-100 text-purple-600
    dark:bg-purple-950/70 dark:text-purple-400
  `,
  green: `
    bg-emerald-100 text-emerald-600
    dark:bg-emerald-950/70 dark:text-emerald-400
  `,
  pink: `
    bg-pink-100 text-pink-600
    dark:bg-pink-950/70 dark:text-pink-400
  `,
  red: `
    bg-red-100 text-red-600
    dark:bg-red-950/70 dark:text-red-400
  `,
  slate: `
    bg-slate-100 text-slate-600
    dark:bg-slate-800 dark:text-slate-300
  `,
};

export function HomeCategoryCard({
  category,
  selected = false,
  onClick,
}: HomeCategoryCardProps) {
  const Icon = categoryIcons[category.icon];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        `
          group flex h-full min-h-32 w-full
          cursor-pointer flex-col items-center
          justify-center gap-3 rounded-2xl
          border border-slate-200 bg-white
          px-3 py-5 shadow-sm

          transition-all duration-300
          hover:-translate-y-1
          hover:border-sky-300
          hover:shadow-md
          active:scale-[0.98]

          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-brand/50

          dark:border-slate-800
          dark:bg-slate-900
          dark:hover:border-sky-800

          motion-reduce:transform-none
          motion-reduce:transition-none
        `,
        selected &&
          `
            border-brand bg-brand-soft
            ring-1 ring-brand

            dark:border-brand
            dark:bg-brand-soft
          `,
      )}
    >
      <div
        className={cn(
          `
            flex size-14 shrink-0
            items-center justify-center
            rounded-2xl

            transition-transform duration-300
            group-hover:scale-110
            motion-reduce:transform-none
          `,
          categoryColors[category.color],
        )}
      >
        <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
      </div>

      <span
        className="
          text-center text-sm font-medium
          text-slate-700 transition-colors

          group-hover:text-brand-text

          dark:text-slate-200
        "
      >
        {category.name}
      </span>
    </button>
  );
}
