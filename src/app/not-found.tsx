import type { Metadata } from "next";
import NotFoundClient from "@/components/NotFoundClient";
import { getBrandTitle } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: getBrandTitle("ページが見つかりません"),
  description: "お探しのページは削除されたか、URLが間違っている可能性があります。",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return <NotFoundClient />;
}
