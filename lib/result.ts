// =============================================================================
// Result helper for server-side data loading.
//
// Pages and layouts must never let a database/network failure escape as an
// unhandled exception: in development that triggers the Next.js error overlay,
// and in production it replaces the whole page. Wrapping the load in attempt()
// converts the failure into a value the UI can render as a friendly toast.
//
// NOTE: never wrap redirect()/notFound() in attempt() — those work by throwing.
// =============================================================================

export type Result<T> = { ok: true; data: T } | { ok: false };

/** Runs an async loader, logs any failure with a context tag, and never throws. */
export async function attempt<T>(loader: () => Promise<T>, context: string): Promise<Result<T>> {
  try {
    return { ok: true, data: await loader() };
  } catch (error) {
    console.error(`[${context}]`, error);
    return { ok: false };
  }
}
