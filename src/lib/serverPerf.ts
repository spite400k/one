export async function withServerPerf<T>(
  label: string,
  fn: () => Promise<T>,
  warnMs = 400
): Promise<T> {
  const start = Date.now();
  try {
    return await fn();
  } finally {
    const duration = Date.now() - start;
    if (duration >= warnMs || process.env.LOG_PERF === "1") {
      console.info(`[perf] ${label}: ${duration}ms`);
    }
  }
}
