import { Link } from "react-router-dom";
import { wordmarkSrc } from "@/lib/asset";

/** The shop's own blackletter wordmark (from the original logo), with a metallic sheen on hover. */
export function Logo({ className = "h-11", onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} aria-label="Our Planet Barbershop, home" className={`group relative block aspect-[652/434] ${className}`}>
      <img src={wordmarkSrc} alt="" width={652} height={434} className="h-full w-full object-contain" />
      <span
        aria-hidden="true"
        className="wordmark-sheen absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:animate-sheen group-hover:opacity-100"
      />
    </Link>
  );
}

export function Arabic({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span lang="ar" dir="rtl" className={`font-arabic text-left ${className}`}>
      {children}
    </span>
  );
}
