import { cache } from "react";
import { unstable_cache } from "next/cache";

/** unstable_cache のキーに使える引数型 */
export type CacheKeyPart = string | number | boolean;

type AsyncFn<TArgs extends CacheKeyPart[], TResult> = (
  ...args: TArgs
) => Promise<TResult>;

/** Vitest では request scope が無いため React.cache を無効化（テスト間の汚染防止） */
const requestDedupe =
  process.env.VITEST === "true"
    ? <T extends (...args: never[]) => unknown>(fn: T) => fn
    : cache;

/**
 * サーバー取得の共通キャッシュ:
 * - React.cache … 同一リクエスト内の dedupe（metadata + page など）
 * - unstable_cache … リクエスト横断の Data Cache（旧 fetch revalidate 相当）
 */
export function createCachedServerFn<TArgs extends CacheKeyPart[], TResult>(
  fn: AsyncFn<TArgs, TResult>,
  keyPrefix: string,
  options: { revalidate: number; tags?: string[] },
): AsyncFn<TArgs, TResult> {
  const dataCached = unstable_cache(
    async (...args: TArgs) => fn(...args),
    [keyPrefix],
    {
      revalidate: options.revalidate,
      tags: options.tags ?? [keyPrefix],
    },
  );

  return requestDedupe((...args: TArgs) => dataCached(...args)) as AsyncFn<
    TArgs,
    TResult
  >;
}
