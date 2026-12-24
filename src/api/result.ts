import type { APIResponse } from '@playwright/test';

interface ErrorBody {
  error: string;
  fieldErrors?: string[];
}

/** Checking `ok` tells TypeScript which body it is. An empty body is null. */
export type ApiResult<T> =
  | { ok: true; status: number; body: T }
  | { ok: false; status: number; body: ErrorBody | null };

export async function toResult<T>(response: APIResponse): Promise<ApiResult<T>> {
  const text = await response.text();
  // The types describe what docs/APP_NOTES.md recorded. Nothing checks them at run time.
  const body = (text === '' ? null : JSON.parse(text)) as unknown;
  return { ok: response.ok(), status: response.status(), body } as ApiResult<T>;
}

/** The body of a call that has to succeed. Otherwise fails with what the app really answered. */
export function bodyOf<T>(result: ApiResult<T>): T {
  if (!result.ok) {
    throw new Error(`Expected a successful response, got ${result.status}: ${JSON.stringify(result.body)}`);
  }
  return result.body;
}
