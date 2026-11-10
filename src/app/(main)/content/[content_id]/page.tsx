import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { resolveLegacyProductCanonicalPath } from "@/lib/seo/resolveLegacyProductCanonicalPath";

type PageProps = {
  params: Promise<{ content_id: string }>;
};

/** 旧URLの一時受け。常に noindex（正規URLへ301するため） */
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

async function redirectOrNotFound(contentId: string): Promise<never> {
  const href = await resolveLegacyProductCanonicalPath(contentId);
  if (!href) {
    notFound();
  }
  permanentRedirect(href);
}

export default async function LegacyContentRedirectPage({ params }: PageProps) {
  const { content_id } = await params;
  await redirectOrNotFound(content_id);
}
