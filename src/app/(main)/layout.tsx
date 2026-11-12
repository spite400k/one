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
      {/*
        pb-20: ボトムナビ分。
        overflow-x-clip: 横溢れ防止。hidden だと sticky（フィルター左帯）が効かなくなる。
      */}
      <main className="flex-1 overflow-x-clip p-4 pb-20 md:pt-24 md:pb-4">
        <InternationalUserBanner />
        {children}
      </main>
      <Footer />
    </>
  );
}
