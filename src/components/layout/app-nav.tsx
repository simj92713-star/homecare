"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "대시보드" },
  { href: "/inquiries", label: "문의" },
  { href: "/appointments", label: "예약" },
  { href: "/settings", label: "설정" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white md:static md:border-t-0 md:bg-transparent">
      <ul className="mx-auto grid max-w-5xl grid-cols-4 md:flex md:gap-2">
        {links.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`block px-3 py-3 text-center text-sm md:rounded-lg md:py-2 ${
                  active ? "font-semibold text-sky-800" : "text-slate-600"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
