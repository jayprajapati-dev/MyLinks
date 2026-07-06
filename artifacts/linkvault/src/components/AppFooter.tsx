import { Link } from "wouter";
import { Link2 } from "lucide-react";

export default function AppFooter() {
  return (
    <footer className="border-t bg-card mt-auto">
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                <Link2 className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">MyLinks</span>
            </div>
            <p className="text-sm text-muted-foreground">Save what matters. Find it instantly.</p>
            <p className="text-xs text-muted-foreground/70 mt-1">All your data stays on your device. No login, no server storage.</p>
          </div>

          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            {[
              { label: "About", href: "/about" },
              { label: "How to Use", href: "/how-to-use" },
              { label: "Privacy Policy", href: "/privacy-policy" },
              { label: "Terms", href: "/terms" },
            ].map(({ label, href }) => (
              <Link key={href} href={href}>
                <span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t flex items-center justify-between flex-wrap gap-2">
          <p className="text-xs text-muted-foreground/60">&copy; {new Date().getFullYear()} MyLinks. All rights reserved.</p>
          <p className="text-xs text-muted-foreground/40">Built for people who save things worth finding again.</p>
        </div>
      </div>
    </footer>
  );
}
