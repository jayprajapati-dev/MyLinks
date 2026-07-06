import { useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import AppFooter from "@/components/AppFooter";

export default function Privacy() {
  useEffect(() => { document.title = "Privacy Policy – MyLinks"; }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />
      <main className="flex-1">
        <section className="bg-foreground text-primary-foreground py-16 px-4">
          <div className="container mx-auto max-w-2xl">
            <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
            <p className="text-primary-foreground/60 text-sm">Last updated: July 2026</p>
          </div>
        </section>

        <div className="container mx-auto max-w-3xl px-4 py-14 space-y-10">
          <div className="bg-card border border-border rounded-xl p-6 text-sm text-muted-foreground leading-relaxed">
            <strong className="text-foreground block mb-2">The short version</strong>
            MyLinks stores all your data locally in your own browser. We collect nothing. We see nothing. Nothing ever leaves your device.
          </div>

          {[
            { title: "1. No account required", body: "MyLinks does not require you to create an account, provide an email address, or share any personal information. The app works without any identity or authentication." },
            { title: "2. Local storage only", body: "All saved links, titles, folder names, and any other data you enter into MyLinks is stored exclusively in your browser's localStorage. This data is never transmitted to, or stored on, any external server or database. The MyLinks developers have no access to your data — it never leaves your device." },
            { title: "3. Exported backup files", body: "When you use the Export feature, a JSON file is downloaded directly to your own device. This file is your sole responsibility to store safely. MyLinks does not upload or store your backup files anywhere." },
            { title: "4. Analytics and tracking", body: "This site currently does not use any tracking, analytics, cookies, or third-party data collection tools. If this changes in the future, this policy will be updated to reflect it — and any analytics added would be anonymous and would not include your saved link content." },
            { title: "5. Third-party services", body: "MyLinks does not integrate with any third-party services that collect personal data. Fonts are loaded from Google Fonts, which may log a standard server request (IP address, browser type) — this is not under our control, but no link data or personal information is shared." },
            { title: "6. Data loss", body: "Since all data is stored in your browser, it may be lost if you clear your browser cache or switch devices. We strongly recommend using the Export feature to maintain a backup. MyLinks is not liable for data loss resulting from browser storage clearing." },
            { title: "7. Changes to this policy", body: "We may update this Privacy Policy from time to time. Any changes will be reflected on this page with an updated date at the top. Continued use of MyLinks after changes constitutes your acceptance of the updated policy." },
            { title: "8. Contact", body: "If you have any questions about this privacy policy, you can reach us at: hello@mylinks.app (placeholder — update with your actual contact)." },
          ].map(({ title, body }) => (
            <section key={title}>
              <h2 className="text-lg font-semibold mb-3">{title}</h2>
              <p className="text-muted-foreground leading-relaxed text-sm">{body}</p>
            </section>
          ))}
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
