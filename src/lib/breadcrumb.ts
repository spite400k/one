// src/lib/breadcrumb.ts
import { BreadcrumbItem } from "@/components/common/Breadcrumb";

export type PageType = "home" | "comic" | "photo" | "videoc" | "videoa" | "digital_doujin" | "actress" | "maker";

interface BreadcrumbOptions {
  pageType: PageType;
  pageLabel?: string; // ページタイトルを上書きしたい場合
}

export function generateBreadcrumbItems(options: BreadcrumbOptions): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [{ label: "ホーム", href: "/" }];

  switch (options.pageType) {
    case "comic":
      items.push({
        label: options.pageLabel || "コミック作品一覧",
        href: "/comic",
      });
      break;
    case "photo":
      items.push({
        label: options.pageLabel || "写真集作品一覧",
        href: "/photo",
      });
      break;
    case "videoc":
      items.push({
        label: options.pageLabel || "動画(素人)作品一覧",
        href: "/videoc",
      });
      break;
    case "videoa":
      items.push({
        label: options.pageLabel || "動画(AV)作品一覧",
        href: "/videoa",
      });
      break;
    case "digital_doujin":
      items.push({
        label: options.pageLabel || "同人作品一覧",
        href: "/digital_doujin",
      });
      break;
    case "actress":
      items.push({
        label: options.pageLabel || "女優一覧",
        href: "/actress",
      });
      break;
    case "maker":
      items.push({
        label: options.pageLabel || "メーカー一覧",
        href: "/maker",
      });
      break;
    default:
      break;
  }

  return items;
}
