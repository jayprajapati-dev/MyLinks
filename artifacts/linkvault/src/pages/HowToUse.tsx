import { useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import AppFooter from "@/components/AppFooter";
import { Plus, Search, FolderOpen, Pencil, Download, Shield } from "lucide-react";

const steps = [
  { icon: Plus, step: 1, title: "Add a link", desc: 'Click the "+ Add Link" button at the top right. Paste the URL, give it a title, and optionally pick or create a folder. Hit Save — your link appears instantly.' },
  { icon: Search, step: 2, title: "Find a link fast", desc: "Use the search bar at the top. Even small spelling mistakes will still find the right result — the search is fuzzy and typo-tolerant." },
  { icon: FolderOpen, step: 3, title: "Filter by folder", desc: "Click any folder in the left sidebar to instantly narrow down your list. You can create unlimited nested subfolders for deep organization." },
  { icon: Pencil, step: 4, title: "Edit or delete anytime", desc: "Hover over any card to see the options menu. Use the three-dot menu to Edit, view Details, or Delete a link. You can also switch to Table view for a spreadsheet-style layout." },
  { icon: Download, step: 5, title: "Back up your data", desc: 'Use the "Export" button in the top bar to download a backup file. Use "Import" to restore it on a new device or browser.' },
  { icon: Shield, step: 6, title: "Your data stays private", desc: "Everything is stored only in your own browser. Nothing is sent to any server. MyLinks works with zero account setup." },
];

const faq = [
  { q: "Will I lose my data if I clear my browser cache?", a: "Yes — your links are stored in your browser's localStorage, which is cleared when you clear browser data. Export a backup first!" },
  { q: "Do I need to create an account?", a: "No. MyLinks works completely without any login or account. Just open and use it." },
  { q: "Can I use it on multiple devices?", a: "Yes. Export your links from one device, then use Import on another device or browser to load them there." },
  { q: "How do I create a subfolder?", a: "Right-click or use the three-dot menu on any folder in the sidebar, and choose \"Add Subfolder\". You can nest folders as many levels deep as you like." },
  { q: "Can I switch between card and table view?", a: "Yes — use the card/table toggle buttons in the top right of the main view to switch between a card grid and a sortable table." },
];

export default function HowToUse() {
  useEffect(() => { document.title = "How to Use – MyLinks"; }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />
      <main className="flex-1">
        <section className="bg-foreground text-primary-foreground py-20 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold mb-4">How to Use MyLinks</h1>
            <p className="text-primary-foreground/75 text-lg">A quick guide to saving, organizing, and finding your links.</p>
          </div>
        </section>

        <div className="container mx-auto max-w-3xl px-4 py-16 space-y-16">
          <section>
            <h2 className="text-2xl font-bold mb-8">Step by step</h2>
            <div className="space-y-5">
              {steps.map(({ icon: Icon, step, title, desc }) => (
                <div key={step} className="flex gap-5 p-5 rounded-xl border border-border bg-card">
                  <div className="flex-shrink-0 flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                      {step}
                    </div>
                    {step < steps.length && <div className="w-px flex-1 bg-border min-h-[24px]" />}
                  </div>
                  <div className="pt-1.5 pb-2">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-4 h-4 text-primary" />
                      <h3 className="font-semibold">{title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6">Frequently asked questions</h2>
            <div className="space-y-4">
              {faq.map(({ q, a }) => (
                <div key={q} className="p-5 rounded-xl border border-border bg-card">
                  <h3 className="font-semibold mb-2 text-sm">{q}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="text-center">
            <a href="/" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
              Start using MyLinks
            </a>
          </section>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
