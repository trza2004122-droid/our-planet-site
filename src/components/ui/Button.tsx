import type { ReactNode, MouseEventHandler } from "react";
import { Link } from "react-router-dom";

type Variant = "gold" | "line" | "quiet";
type Size = "md" | "lg";

interface Common {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  icon?: ReactNode;
  cursor?: string;
}

type Props = Common &
  (
    | { to: string; href?: never; onClick?: MouseEventHandler; type?: never; disabled?: never; external?: never }
    | { href: string; to?: never; onClick?: MouseEventHandler; type?: never; disabled?: never; external?: boolean }
    | { to?: never; href?: never; onClick?: MouseEventHandler; type?: "button" | "submit"; disabled?: boolean; external?: never }
  );

const base =
  "group relative inline-flex select-none items-center justify-center gap-3 overflow-hidden rounded-full font-medium transition-[color,border-color,opacity] duration-500 ease-[var(--ease-expo)] disabled:cursor-not-allowed disabled:opacity-45";

const sizes: Record<Size, string> = {
  md: "h-11 px-6 text-[0.95rem]",
  lg: "h-14 px-8 text-base sm:h-16 sm:px-10 sm:text-[1.05rem] wide",
};

const variants: Record<Variant, string> = {
  gold: "border border-gold/70 text-gold-hi hover:text-ink focus-visible:text-ink",
  line: "border border-silver/30 text-bone hover:border-silver/70",
  quiet: "text-bone/80 hover:text-bone px-0",
};

/** Pill button. The gold variant fills with metal from the bottom on hover. */
export function Button(props: Props) {
  const { children, variant = "gold", size = "md", className = "", icon, cursor } = props;
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${variant === "quiet" ? "!px-0 !h-auto" : ""} ${className}`;

  const inner = (
    <>
      {variant === "gold" && (
        <span
          aria-hidden="true"
          className="absolute inset-0 translate-y-[101%] rounded-full bg-[linear-gradient(100deg,#8a6a2e,#ecd8a0_40%,#c8a15a_62%,#f3e3b5_80%,#8a6a2e)] transition-transform duration-600 ease-[var(--ease-expo)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
        />
      )}
      <span className="relative z-10">{children}</span>
      {icon && <span className="relative z-10 transition-transform duration-500 group-hover:translate-x-0.5">{icon}</span>}
    </>
  );

  if ("to" in props && props.to !== undefined) {
    return (
      <Link to={props.to} className={cls} onClick={props.onClick} data-cursor={cursor}>
        {inner}
      </Link>
    );
  }
  if ("href" in props && props.href !== undefined) {
    return (
      <a
        href={props.href}
        className={cls}
        onClick={props.onClick}
        data-cursor={cursor}
        {...(props.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {inner}
      </a>
    );
  }
  return (
    <button type={props.type ?? "button"} className={cls} onClick={props.onClick} disabled={props.disabled} data-cursor={cursor}>
      {inner}
    </button>
  );
}
