"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, Ellipsis, House, LogOut, Package, ReceiptText, Settings, ShoppingBag, Store, Users } from "lucide-react";
import { cn } from "cn";
import { OrderlyLogo, OrderlyMark } from "@/components/brand/orderly-logo";

// Sidebar (tablet and laptop): everything.
const ITEMS = [
  { href: "/app", label: "Home", icon: House },
  { href: "/app/orders", label: "Orders", icon: ReceiptText },
  { href: "/app/sell", label: "Sell in person", icon: ShoppingBag },
  { href: "/app/products", label: "Products", icon: Package },
  { href: "/app/customers", label: "Customers", icon: Users },
  { href: "/app/sales", label: "Sales", icon: ChartColumn },
  { href: "/app/store", label: "Store", icon: Store },
  { href: "/app/settings", label: "Settings", icon: Settings },
] as const;

// Bottom menu (phones): five buttons; the rest sit under More.
const MORE = ["/app/more", "/app/customers", "/app/sales", "/app/store", "/app/settings"];
const BOTTOM = [
  { href: "/app", label: "Home", icon: House, also: [] as string[] },
  { href: "/app/orders", label: "Orders", icon: ReceiptText, also: [] },
  { href: "/app/sell", label: "Sell", icon: ShoppingBag, also: [] },
  { href: "/app/products", label: "Products", icon: Package, also: [] },
  { href: "/app/more", label: "More", icon: Ellipsis, also: MORE },
];

type IsActive = (href: string) => boolean;
const none: IsActive = () => false;

// Reading the address needs a Suspense boundary on dynamic pages, so each
// menu renders straight away with nothing highlighted, then fills in.
function WithActive({ children }: { children: (isActive: IsActive) => React.ReactNode }) {
  const pathname = usePathname();
  return children((href) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href)));
}

function Active({ children }: { children: (isActive: IsActive) => React.ReactNode }) {
  return (
    <Suspense fallback={children(none)}>
      <WithActive>{children}</WithActive>
    </Suspense>
  );
}

// Phones: a fixed menu along the bottom. Hidden from tablet up.
export function BottomNav() {
  return <Active>{(isActive) => <BottomNavView isActive={isActive} />}</Active>;
}

function BottomNavView({ isActive }: { isActive: IsActive }) {
  return (
    <nav
      aria-label="Seller app"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {BOTTOM.map(({ href, label, icon: Icon, also }) => {
          const active = isActive(href) || also.some(isActive);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors [-webkit-tap-highlight-color:transparent]",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span className={cn("grid h-8 w-12 place-items-center rounded-full transition-colors", active && "bg-mist")}>
                  <Icon className="size-5" strokeWidth={active ? 2.4 : 2} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Tablet and up: a sidebar on the left. Icons only on tablets, icons and
// labels on laptops.
export function SideNav() {
  return <Active>{(isActive) => <SideNavView isActive={isActive} />}</Active>;
}

function SideNavView({ isActive }: { isActive: IsActive }) {
  return (
    <nav
      aria-label="Seller app"
      className="fixed inset-y-0 left-0 z-40 hidden w-20 flex-col border-r border-border bg-card md:flex lg:w-64"
    >
      <Link href="/app" aria-label="Orderly home" className="flex h-20 items-center justify-center lg:justify-start lg:px-6">
        <span className="lg:hidden">
          <OrderlyMark size={36} />
        </span>
        <span className="hidden lg:block">
          <OrderlyLogo size={30} />
        </span>
      </Link>
      <ul className="flex flex-col gap-1 px-3 pt-2">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                title={label}
                className={cn(
                  "flex h-12 items-center justify-center gap-3 rounded-xl text-[15px] font-semibold transition-colors lg:justify-start lg:px-3",
                  active ? "bg-mist text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-5 shrink-0" strokeWidth={active ? 2.4 : 2} aria-hidden />
                <span className="sr-only lg:not-sr-only">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <form action="/auth/signout" method="post" className="mt-auto px-3 pb-5">
        <button
          type="submit"
          title="Sign out"
          className="flex h-12 w-full items-center justify-center gap-3 rounded-xl text-[15px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:justify-start lg:px-3"
        >
          <LogOut className="size-5 shrink-0" aria-hidden />
          <span className="sr-only lg:not-sr-only">Sign out</span>
        </button>
      </form>
    </nav>
  );
}
