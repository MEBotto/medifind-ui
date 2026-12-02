import { cn } from "@/lib/utils";
export function AccountIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      aria-hidden="true"
      className={cn("select-none", className)}
    >
      <circle
        cx="160"
        cy="160"
        r="142"
        className="fill-sky-200/50 dark:fill-sky-900/30"
      />
      <circle
        cx="160"
        cy="160"
        r="112"
        className="fill-sky-50/70 dark:fill-sky-950/70"
      />
      <g className="stroke-brand-text" strokeWidth="5" strokeLinecap="round">
        <path d="M38 63V87 M26 75H50 M279 53V77 M267 65H291 M42 232V252 M32 242H52" />
      </g>
      <g fill="#38BDF8">
        <circle cx="87" cy="35" r="6" />
        <circle cx="285" cy="143" r="9" />
        <circle cx="64" cy="188" r="5" />
      </g>
      <rect
        x="91"
        y="61"
        width="153"
        height="209"
        rx="26"
        className="fill-sky-300/40 dark:fill-sky-900/40"
      />
      <rect
        x="80"
        y="47"
        width="153"
        height="209"
        rx="26"
        strokeWidth="2"
        className="fill-white stroke-sky-200 dark:fill-slate-800 dark:stroke-sky-800"
      />
      <circle
        cx="156.5"
        cy="122"
        r="47"
        className="fill-sky-100 dark:fill-sky-900/60"
      />
      <circle cx="156.5" cy="108" r="17" fill="#1679AE" />
      <path
        d="M126 151V146 C126 129 139 125 156.5 125 C174 125 187 129 187 146 V151Z"
        fill="#1679AE"
      />
      <rect
        x="105"
        y="185"
        width="103"
        height="9"
        rx="4.5"
        className="fill-sky-200 dark:fill-sky-800"
      />
      <rect
        x="105"
        y="203"
        width="78"
        height="8"
        rx="4"
        className="fill-slate-200 dark:fill-slate-600"
      />
      <rect
        x="105"
        y="220"
        width="58"
        height="8"
        rx="4"
        className="fill-slate-200 dark:fill-slate-600"
      />
      <circle
        cx="236"
        cy="239"
        r="41"
        strokeWidth="5"
        className="fill-brand stroke-sky-50 dark:stroke-sky-950"
      />
      <path
        d="M219 239L231 251L254 228"
        stroke="white"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
