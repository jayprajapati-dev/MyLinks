import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Link2, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "How to Use", href: "/how-to-use" },
  { label: "About", href: "/about" },
];

export default function AppHeader() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-foreground text-primary-foreground shadow-md">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between max-w-6xl">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded-lg bg-primary-foreground/15 flex items-center justify-center">
            <Link2 className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg tracking-tight text-primary-foreground">MyLinks</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ label, href }) => (
            <Link key={href} href={href}>
              <span className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                location === href
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
              }`}>
                {label}
              </span>
            </Link>
          ))}
        </nav>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden text-primary-foreground hover:bg-primary-foreground/10" data-testid="button-mobile-menu">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-64 bg-foreground border-primary-foreground/10 p-0">
            <div className="flex items-center justify-between px-5 py-4 border-b border-primary-foreground/10">
              <span className="font-bold text-primary-foreground">MyLinks</span>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <nav className="flex flex-col p-4 gap-1">
              {NAV_LINKS.map(({ label, href }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)}>
                  <span className={`block px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                    location === href
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
                  }`}>
                    {label}
                  </span>
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
