import keptFile from "@/data/gsc-indexed-paths.json";
import generatedFile from "@/data/indexable-paths.json";

type PathListFile = { paths?: string[] };

export function normalizePathname(pathname: string): string {
  const trimmed = (pathname ?? "").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withSlash.replace(/\/+$/, "") || "/";
}

export function pathSetFromList(paths: readonly string[]): Set<string> {
  return new Set(paths.map(normalizePathname));
}

function pathsOf(file: PathListFile | string[]): string[] {
  if (Array.isArray(file)) return file;
  return file.paths ?? [];
}

const generatedPaths = pathSetFromList(pathsOf(generatedFile));
const keptIndexedPaths = pathSetFromList(pathsOf(keptFile));

/**
 * sitemap と同期した公開インデックス対象。
 * 生成ファイルがあればそれを使い、なければ GSC インデックス済み allowlist。
 */
export function isIndexablePublicPath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  if (generatedPaths.size > 0) return generatedPaths.has(path);
  return keptIndexedPaths.has(path);
}

export function pickDiscoveryPaths(
  candidates: readonly { path: string; score: number }[],
  keptPaths: Iterable<string>,
  limit: number,
): string[] {
  const keptSet = pathSetFromList([...keptPaths]);
  const cap = Number.isFinite(limit) ? Math.max(0, limit) : 0;
  return [...candidates]
    .filter((candidate) => !keptSet.has(normalizePathname(candidate.path)))
    .sort(
      (a, b) =>
        b.score - a.score ||
        normalizePathname(a.path).localeCompare(normalizePathname(b.path)),
    )
    .slice(0, cap)
    .map((candidate) => normalizePathname(candidate.path));
}
