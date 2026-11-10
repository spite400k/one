import React from "react";
import { vi } from "vitest";

vi.mock("next/image", () => ({
  default: function MockImage(props: Record<string, unknown>) {
    const { fill, priority, unoptimized, ...rest } = props;
    void fill;
    void priority;
    void unoptimized;
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt="" {...rest} />;
  },
}));

vi.mock("next/link", () => ({
  default: function MockLink({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  },
}));

vi.mock("next/script", () => ({
  default: function MockScript() {
    return null;
  },
}));

vi.mock("next/head", () => ({
  default: function MockHead({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
  },
}));

vi.mock("next/dynamic", () => ({
  default: function dynamic(
    loader: () => Promise<{ default: React.ComponentType }>,
    options?: { loading?: () => React.ReactNode; ssr?: boolean },
  ) {
    const Loading = options?.loading ?? (() => null);
    const Lazy = React.lazy(async () => {
      const mod = await loader();
      return { default: mod.default ?? mod };
    });
    return function DynamicComponent(props: Record<string, unknown>) {
      return (
        <React.Suspense fallback={<Loading />}>
          <Lazy {...props} />
        </React.Suspense>
      );
    };
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
  }),
}));

/** Data Cache はテストでは素通し（実体の DB モックを検証するため） */
vi.mock("next/cache", () => ({
  unstable_cache:
    <T extends (...args: never[]) => unknown>(fn: T) =>
    fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));
