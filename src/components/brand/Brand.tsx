import Link from "next/link";
import type { MouseEventHandler } from "react";

type BrandProps = {
  href?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  compact?: boolean;
  inverse?: boolean;
  iconOnly?: boolean;
  collapsible?: boolean;
  expanded?: boolean;
  className?: string;
};

export function Brand({
  href = "/",
  onClick,
  compact = false,
  inverse = false,
  iconOnly = false,
  collapsible = false,
  expanded = true,
  className = "",
}: BrandProps) {
  const markClass = collapsible
    ? "absolute left-0 size-9 shrink-0 translate-x-1"
    : compact ? "size-9 shrink-0" : "size-11 shrink-0";

  const label = (
    <span className={collapsible ? "relative flex min-h-9 w-full items-center gap-0" : "inline-flex items-center gap-3"}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className={markClass} fill="none">
        <rect width="64" height="64" rx="15" fill="#315F42" />
        <path d="M15 44V20h5l12 15 12-15h5v24h-6V29L32 42 21 29v15h-6Z" fill="#FFF8EC" />
      </svg>
      {!iconOnly && (
        <span
          data-sidebar-label={collapsible ? "" : undefined}
          aria-hidden={collapsible && !expanded}
          className={`min-w-0 overflow-hidden whitespace-nowrap ${collapsible ? `ml-12 max-w-[160px] translate-x-2 opacity-0 transition-[opacity,translate] duration-150 ease-[cubic-bezier(.22,1,.36,1)] ${expanded ? "translate-x-0 opacity-100" : ""}` : ""}`}
        >
          <span className={`block font-serif font-semibold leading-none tracking-[-0.045em] ${compact ? "text-lg" : "text-[22px]"} ${inverse ? "text-white" : "text-[#234B39]"}`}>MesaViva <span className={inverse ? "text-[#CDE0C7]" : "text-[#6F9F72]"}>3D</span></span>
          {!compact && <span className={`mt-1.5 block text-[10px] tracking-[.04em] ${inverse ? "text-white/60" : "text-neutral-500"}`}>Cardápios digitais interativos</span>}
        </span>
      )}
    </span>
  );

  return <Link href={href} onClick={onClick} aria-label="MesaViva 3D — início" className={className}>{label}</Link>;
}
