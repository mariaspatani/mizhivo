type AbleVerseErrorOptions = {
  mechanism?: "manual" | "onerror" | "unhandledrejection" | "react_error_boundary";
  handled?: boolean;
  severity?: "error" | "warning" | "info";
};

type AbleVerseErrorEvents = {
  captureException?: (
    error: unknown,
    context?: Record<string, unknown>,
    options?: AbleVerseErrorOptions,
  ) => void;
};

declare global {
  interface Window {
    /** @internal editor preview hook — do not use directly */
    __lovableEvents?: AbleVerseErrorEvents;
    /** @internal editor preview hook — do not use directly */
    __lovableReportRuntimeError?: (payload: {
      message: string;
      stack?: string;
      filename?: string;
    }) => void;
  }
}

export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.__lovableEvents?.captureException?.(
    error,
    {
      source: "react_error_boundary",
      route: window.location.pathname,
      ...context,
    },
    {
      mechanism: "react_error_boundary",
      handled: false,
      severity: "error",
    },
  );
  // Forward to editor's runtime reporting hook (only active inside editor preview).
  // React error boundaries don't re-throw to window.onerror, so this keeps the
  // editor telemetry informed without affecting production users.
  const message =
    error instanceof Response
      ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`
      : error instanceof Error
        ? error.message
        : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  window.__lovableReportRuntimeError?.({
    message,
    ...(stack !== undefined && { stack }),
    filename: window.location.pathname,
  });
}

/** @deprecated use reportError instead */
export const reportLovableError = reportError;
