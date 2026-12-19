// Isolated from classroom objects by the progress: prefix. Only opaque packets
// arrive here. A write must name the version that was actually previewed.
type Packet = {
  id: string;
  version: number;
  action: "save" | "load" | "remove";
  payload?: string;
};
type Stored = { version: number; expires: number; payload: string };
type Store = {
  get<T>(k: string): Promise<T | undefined>;
  put(k: string, v: Stored): Promise<unknown>;
  setAlarm(n: number): Promise<unknown>;
  deleteAll(): Promise<unknown>;
  deleteAlarm(): Promise<unknown>;
};
export function progressRequest(raw: unknown): Packet | undefined {
  const r = raw as Packet;
  if (
    !r ||
    typeof r.id !== "string" ||
    !/^[a-f0-9]{64}$/.test(r.id) ||
    !Number.isSafeInteger(r.version) ||
    r.version < 0 ||
    !["load", "save", "remove"].includes(r.action)
  )
    return;
  if (
    r.action === "save" &&
    (typeof r.payload !== "string" ||
      r.payload.length > 98000 ||
      !/^[A-Za-z0-9+/]{38,}={0,2}$/.test(r.payload))
  )
    return;
  return {
    id: r.id,
    version: r.version,
    action: r.action,
    payload: r.action === "save" ? r.payload : undefined,
  };
}
export async function progressStore(store: Store, p: Packet, now: number) {
  let current = await store.get<Stored>("packet");
  if (current && current.expires <= now) {
    await store.deleteAll();
    current = undefined;
  }
  if (p.action === "load")
    return current
      ? { status: 200, data: current }
      : { status: 404, data: { error: "missing" } };
  if ((current?.version ?? 0) !== p.version)
    return { status: 409, data: { error: "changed" } };
  if (p.action === "remove") {
    await store.deleteAll();
    await store.deleteAlarm();
    return { status: 200, data: { removed: true } };
  }
  const expires = now + 14 * 86400000,
    version = p.version + 1;
  await store.setAlarm(expires);
  await store.put("packet", { version, payload: p.payload!, expires });
  return { status: 200, data: { version, expires } };
}
