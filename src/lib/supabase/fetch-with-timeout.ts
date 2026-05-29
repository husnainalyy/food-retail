import { QUERY_TIMEOUT_MS } from "@/lib/constants";

export class QueryTimeoutError extends Error {
  constructor(ms: number = QUERY_TIMEOUT_MS) {
    super(`Request timed out after ${ms / 1000} seconds. Please try again.`);
    this.name = "QueryTimeoutError";
  }
}

export async function queryWithTimeout<T>(
  promise: PromiseLike<T>,
  ms: number = QUERY_TIMEOUT_MS
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new QueryTimeoutError(ms)), ms);
  });

  try {
    return await Promise.race([Promise.resolve(promise), timeoutPromise]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}
