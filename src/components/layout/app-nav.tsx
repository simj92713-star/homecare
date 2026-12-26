"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarIcon, HomeIcon, InboxIcon, SettingsIcon } from "@/components/ui/icons";
import { LinkPendingSwap } from "@/components/ui/link-pending";
import { Spinner } from "@/components/ui/loading";

const links = [
  { href: "/dashboard", label: "오늘 업무", icon: HomeIcon },
  { href: "/inquiries", label: "문의", icon: InboxIcon },
  { href: "/appointments", label: "예약", icon: CalendarIcon },
  { href: "/settings", label: "설정", icon: SettingsIcon },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:static md:rounded-2xl md:border md:pb-0">
      <ul className="mx-auto grid max-w-5xl grid-cols-4 md:flex md:gap-1 md:p-1.5">
        {links.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          const Icon = link.icon;
          return (
            <li key={link.href} className="md:flex-1">
              <Link
                href={link.href}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-2 text-sm font-semibold md:min-h-12 md:flex-row md:gap-2 md:rounded-xl md:px-4 md:text-base ${
                  active
                    ? "bg-brand-soft text-brand-dark"
                    : "text-muted hover:bg-page hover:text-ink"
                }`}
              >
                <LinkPendingSwap
                  idle={<Icon className="h-6 w-6 md:h-5 md:w-5" />}
                  busy={<Spinner className="h-6 w-6 md:h-5 md:w-5" />}
                />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
