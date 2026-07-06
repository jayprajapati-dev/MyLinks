import { useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import AppFooter from "@/components/AppFooter";

export default function Terms() {
  useEffect(() => { document.title = "Terms & Conditions – MyLinks"; }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />
      <main className="flex-1">
        <section className="bg-foreground text-primary-foreground py-16 px-4">
          <div className="container mx-auto max-w-2xl">
            <h1 className="text-3xl font-bold mb-2">Terms & Conditions</h1>
            <p className="text-primary-foreground/60 text-sm">Last updated: July 2026</p>
          </div>
        </section>

        <div className="container mx-auto max-w-3xl px-4 py-14 space-y-10">
          <div className="bg-card border border-border rounded-xl p-6 text-sm text-muted-foreground leading-relaxed">
            <strong className="text-foreground block mb-2">Plain language summary</strong>
            MyLinks is a free, browser-based tool. Your data is your responsibility. Use it honestly. We're not liable for data you lose if you clear your browser.
          </div>

          {[
            { title: "1. Acceptance of terms", body: "By using MyLinks, you agree to these Terms & Conditions. If you do not agree, please do not use the app." },
            { title: "2. Provided \"as is\"", body: "MyLinks is provided free of charge, \"as is\", without warranty of any kind — express or implied. We make no guarantees about uptime, feature availability, or continued development. The app may change, be updated, or be discontinued at any time." },
            { title: "3. Your data is your responsibility", body: "All data saved in MyLinks is stored in your browser's localStorage. The developers have no access to this data and cannot recover it if it is lost. You are solely responsible for backing up your data using the Export feature. We are not liable for any data loss caused by browser cache clearing, device changes, browser updates, or any other cause." },
            { title: "4. Acceptable use", body: "You agree not to use MyLinks to save or link to content that is illegal, harmful, abusive, defamatory, or otherwise objectionable under applicable law. MyLinks is intended for personal, legitimate use only." },
            { title: "5. Intellectual property", body: "The MyLinks name, logo, and application design are owned by the developer. You may not copy, distribute, or create derivative works from the MyLinks application or its design without permission." },
            { title: "6. Changes to terms or features", body: "We reserve the right to update these Terms & Conditions, change features, update the design, or alter functionality at any time. Changes will be posted on this page with an updated date. Your continued use of the app after any changes constitutes acceptance of the updated terms." },
            { title: "7. Limitation of liability", body: "To the fullest extent permitted by law, the developers of MyLinks shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the app, including but not limited to loss of data." },
            { title: "8. Contact", body: "For questions about these Terms, contact us at: hello@mylinks.app (placeholder — update with your actual contact)." },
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
