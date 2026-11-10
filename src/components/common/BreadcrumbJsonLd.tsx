import type { BreadcrumbItem } from "@/components/common/Breadcrumb";
import { generateBreadcrumbJsonLd } from "@/lib/metadata";

type Props = {
  items: BreadcrumbItem[];
  /** script 要素の id（同一ページに複数置く場合はユニークに） */
  id?: string;
};

/** パンくず BreadcrumbList JSON-LD（初期 HTML に直接出力） */
export default function BreadcrumbJsonLd({
  items,
  id = "breadcrumb-json-ld",
}: Props) {
  const jsonLd = generateBreadcrumbJsonLd(items);

  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
