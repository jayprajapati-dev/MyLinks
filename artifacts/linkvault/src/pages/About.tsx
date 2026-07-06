import { useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import AppFooter from "@/components/AppFooter";
import { Search, FolderOpen, Shield, Download, Zap, Users } from "lucide-react";

const features = [
  { icon: Zap, title: "Instant save", desc: "Paste a URL, give it a title, pick a folder — your link is saved and searchable in seconds." },
  { icon: Search, title: "Smart search", desc: "Fuzzy search that finds what you're looking for even when you can't remember the exact title." },
  { icon: FolderOpen, title: "Unlimited folders", desc: "Create nested folders as deep as you need — organize links into subfolders inside subfolders." },
  { icon: Download, title: "Export & Import", desc: "Download a backup JSON file anytime. Take your links to any browser or device." },
  { icon: Shield, title: "Fully private", desc: "No account, no server, no tracking. Your links live entirely in your own browser storage." },
];

export default function About() {
  useEffect(() => { document.title = "About – MyLinks"; }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />
      <main className="flex-1">
        <section className="bg-foreground text-primary-foreground py-20 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold mb-4">About MyLinks</h1>
            <p className="text-primary-foreground/75 text-lg leading-relaxed">
              A personal, private link vault. Save what matters. Find it instantly.
            </p>
          </div>
        </section>

        <div className="container mx-auto max-w-3xl px-4 py-16 space-y-16">
          <section>
            <h2 className="text-2xl font-bold mb-4">What is MyLinks?</h2>
            <p className="text-muted-foreground leading-relaxed">
              MyLinks is a personal link-saving tool for anyone who bookmarks important websites, articles, tools, or resources and struggles to find them again later. Instead of scattered browser bookmarks or forgotten tabs, you get one clean, searchable, organized place to store links — no login required.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Why we built it</h2>
            <p className="text-muted-foreground leading-relaxed">
              Browser bookmarks are cluttered, hard to search, and don't follow you across devices easily. Tabs get lost. Notes apps aren't built for URLs. MyLinks was built to solve exactly this: a fast, distraction-free way to save and find important links, with folders and search that actually work.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6">Key features</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex gap-4 p-5 rounded-xl border border-border bg-card hover:shadow-sm transition-shadow">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Who it's for</h2>
            <div className="flex gap-3 flex-wrap">
              {["Students", "Researchers", "Professionals", "Writers", "Developers", "Anyone who saves links"].map(role => (
                <span key={role} className="px-4 py-2 rounded-full border border-border bg-muted text-sm font-medium text-muted-foreground">{role}</span>
              ))}
            </div>
            <p className="text-muted-foreground leading-relaxed mt-5">
              If you regularly save links and want a fast, distraction-free way to organize and find them again — MyLinks was made for you.
            </p>
          </section>

          <section className="bg-card rounded-2xl p-8 border border-border text-center">
            <h2 className="text-xl font-bold mb-3">Give it a try</h2>
            <p className="text-muted-foreground mb-5">
              No signup. No installation. Just open the app and start saving links. Your data stays on your device, always.
            </p>
            <a href="/" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
              Open MyLinks
            </a>
          </section>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
