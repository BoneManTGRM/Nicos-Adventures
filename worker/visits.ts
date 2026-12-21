const AUTH_URL = "https://ep-proud-recipe-ars04tvu.neonauth.c-4.us-west-2.aws.neon.tech/neondb/auth";
const DATA_API_URL = "https://ep-proud-recipe-ars04tvu.apirest.c-4.us-west-2.aws.neon.tech/neondb/rest/v1";

function readToken(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as Record<string, unknown>;
  if (typeof record.token === "string") return record.token;
  if (typeof record.access_token === "string") return record.access_token;
  if (record.data && typeof record.data === "object") return readToken(record.data);
  return null;
}

export async function visitorCount(shouldCount:boolean): Promise<number> {
  const signal = AbortSignal.timeout(15000);
  const tokenResponse = await fetch(`${AUTH_URL}/token/anonymous`, {
    headers: { Accept: "application/json" },
    signal, redirect: "manual",
  });
  if (!tokenResponse.ok) throw new Error("Anonymous visitor token unavailable");
  const token = readToken(await tokenResponse.json());
  if (!token) throw new Error("Anonymous visitor token missing");

  const response = await fetch(`${DATA_API_URL}/rpc/register_site_visit`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ count_visit: shouldCount }),
    signal, redirect: "manual",
  });
  if (!response.ok) throw new Error("Visitor count unavailable");
  const payload = await response.json() as unknown;
  const raw = Array.isArray(payload) ? payload[0] : payload;
  if (typeof raw !== "number" && typeof raw !== "string") throw new Error("Visitor count missing");
  const count = Number(raw);
  if (!Number.isFinite(count) || count < 0) throw new Error("Invalid visitor count");
  return Math.round(count);
}
