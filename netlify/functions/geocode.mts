import type { Config } from "@netlify/functions";

// Turns GPS coordinates into a readable street address (street, number, city) in Hebrew.
// Uses the OpenStreetMap Nominatim reverse-geocoding service.
const pick = (a: Record<string, string>, keys: string[]) => keys.map((k) => a[k]).find(Boolean) || "";

export default async (req: Request) => {
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get("lat"));
  const lng = Number(url.searchParams.get("lng"));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return Response.json({ error: "bad coordinates" }, { status: 400 });
  }

  const q = new URLSearchParams({
    format: "jsonv2", lat: String(lat), lon: String(lng),
    zoom: "18", addressdetails: "1", "accept-language": "he",
  });
  let data: any;
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?${q}`, {
      headers: { "User-Agent": "address-lookup-function/1.0", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return Response.json({ error: "lookup failed" }, { status: 502 });
    data = await res.json();
  } catch {
    return Response.json({ error: "lookup failed" }, { status: 502 });
  }

  const a: Record<string, string> = data?.address || {};
  const street = pick(a, ["road", "pedestrian", "footway", "residential", "path", "square"]);
  const number = a.house_number || "";
  const city = pick(a, ["city", "town", "village", "municipality", "hamlet", "suburb"]);
  const place = pick(a, ["amenity", "building", "shop", "tourism", "leisure"]) || data?.name || "";

  const line = [street && (number ? `${street} ${number}` : street), city].filter(Boolean).join(", ");
  const address = line || [place, city].filter(Boolean).join(", ");
  if (!address) return Response.json({ error: "no address" }, { status: 404 });

  return Response.json(
    { address, street, number, city, hasNumber: !!number },
    { headers: { "Cache-Control": "public, max-age=86400" } },
  );
};

export const config: Config = { path: "/api/geocode", method: "GET" };
