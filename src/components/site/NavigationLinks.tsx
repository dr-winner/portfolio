"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavigationLinks({ pages }: { pages: readonly (readonly [string, string])[] }) {
  const path = usePathname();
  return pages.map(([label, href]) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined}
    >
      {label}
    </Link>
  ));
}
