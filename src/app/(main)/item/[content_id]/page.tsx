import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { resolveLegacyProductCanonicalPath } from "@/lib/seo/resolveLegacyProductCanonicalPath";

type PageProps = {
  params: Promise<{ content_id: string }>;
};

/** 旧 /item/{id} 受け。常に noindex（正規URLへ301するため） */
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default async function LegacyItemRedirectPage({ params }: PageProps) {
  const { content_id } = await params;
  const href = await resolveLegacyProductCanonicalPath(content_id);
  if (!href) {
    notFound();
  }
  permanentRedirect(href);
}
