/**
 * Runs `read` once per build process and keeps its result: every page of
 * the build reads the same content. In development it runs on every call,
 * so an edited article shows without restarting the server.
 */
export function readOncePerBuild<T>(read: () => T): () => T {
  let cached: { value: T } | undefined;
  return () => {
    if (process.env.NODE_ENV !== "production") return read();
    cached ??= { value: read() };
    return cached.value;
  };
}
