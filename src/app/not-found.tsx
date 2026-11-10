import type { Metadata } from "next";
import NotFoundClient from "@/components/NotFoundClient";

export const metadata: Metadata = {
  title: "ページが見つかりません | FANZAPORTAL",
  description: "お探しのページは削除されたか、URLが間違っている可能性があります。",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return <NotFoundClient />;
}
