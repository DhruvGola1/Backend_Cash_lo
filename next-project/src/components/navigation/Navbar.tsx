"use client";

import Link from "next/link";
import { Menu, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";

const navItems = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Entries", href: "/entries" },
  { name: "Ledger", href: "/ledger" },
  { name: "Reports", href: "/reports" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold text-foreground"
        >
          <Wallet className="h-5 w-5 text-primary" />
          Pocket Flow
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-5">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.name}
            </Link>
          ))}

          <Button size="sm" className="ml-2">
            Add Entry
          </Button>
        </nav>

        {/* Mobile Navigation */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-foreground"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>

          <SheetContent
            side="left"
            className="w-full bg-background border-r border-border p-2"
          >
            {/* REQUIRED FOR ACCESSIBILITY */}
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>

            <div className="mt-6 flex flex-col gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="rounded-md px-2 py-2 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {item.name}
                </Link>
              ))}

              <Button className="mt-4 w-full">Add Entry</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
