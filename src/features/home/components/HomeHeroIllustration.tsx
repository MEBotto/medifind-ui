import { cn } from "@/lib/utils";

interface HomeHeroIllustrationProps {
  className?: string;
}

export function HomeHeroIllustration({ className }: HomeHeroIllustrationProps) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      aria-hidden="true"
      className={cn("h-auto w-full", className)}
    >
      {/* Background circles */}
      <circle
        cx="160"
        cy="160"
        r="145"
        className="fill-sky-200/50 dark:fill-sky-900/40"
      />

      <circle
        cx="160"
        cy="160"
        r="115"
        className="fill-white/50 dark:fill-sky-800/30"
      />

      <circle
        cx="160"
        cy="160"
        r="85"
        className="fill-sky-100 dark:fill-sky-900/50"
      />

      {/* Medical bag handle */}
      <path
        d="M125 110V82C125 72 133 64 143 64H177C187 64 195 72 195 82V110"
        className="stroke-brand-text"
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* Bag shadow */}
      <rect
        x="75"
        y="118"
        width="184"
        height="155"
        rx="30"
        className="fill-sky-900/10 dark:fill-black/20"
      />

      {/* Medical bag */}
      <rect
        x="68"
        y="108"
        width="184"
        height="155"
        rx="30"
        strokeWidth="2"
        className="
          fill-white stroke-sky-200
          dark:fill-slate-800 dark:stroke-sky-700
        "
      />

      {/* Medical cross */}
      <rect
        x="144"
        y="139"
        width="32"
        height="92"
        rx="9"
        className="fill-brand-text"
      />

      <rect
        x="114"
        y="169"
        width="92"
        height="32"
        rx="9"
        className="fill-brand-text"
      />

      {/* Check circle */}
      <circle cx="252" cy="253" r="36" className="fill-brand" />

      <path
        d="M236 253L247 264L268 242"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Decorative elements */}
      <path
        d="M45 60V84M33 72H57"
        className="stroke-brand-text"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <path
        d="M270 43V63M260 53H280"
        className="stroke-brand-text"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <circle cx="34" cy="220" r="6" className="fill-sky-400/60" />

      <circle cx="288" cy="133" r="8" className="fill-sky-400/60" />

      <circle cx="100" cy="30" r="5" className="fill-sky-400/60" />
    </svg>
  );
}
