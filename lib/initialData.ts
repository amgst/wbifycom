// Data that the build-time prerender (scripts/prerender.js) fetched for the
// page being served. The server render reads it from globalThis, and the
// browser reads the same JSON from window.__WBIFY_DATA__, so the first client
// render matches the prerendered HTML. Pages still refetch fresh data after.
type DataStore = Record<string, unknown>;

const store = (): DataStore => {
    const g = globalThis as unknown as { __WBIFY_DATA__?: DataStore };
    return g.__WBIFY_DATA__ ?? {};
};

export function getInitialData<T>(key: string): T | undefined {
    return store()[key] as T | undefined;
}
