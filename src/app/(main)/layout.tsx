import Header from "@/components/common/Header";
import InternationalUserBanner from "@/components/InternationalUserBanner";
import { ReactNode } from "react";
import Footer from "@/components/common/Footer";

export default function LocaleLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Header />
      {/* pb-20: ボトムナビ分。overflow-x-hidden で横スクロール溢れを防止 */}
      <main className="flex-1 overflow-x-hidden p-4 pb-20 md:pt-24 md:pb-4">
        <InternationalUserBanner />
        {children}
      </main>
      <Footer />
    </>
  );
}
