import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";

// Reads the licence-plate number from the front photo of the vehicle (AI vision via Netlify AI Gateway).
export default async (req: Request) => {
  let image = "";
  try { ({ image } = await req.json()); } catch {}
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image || "");
  if (!m) return Response.json({ error: "bad image" }, { status: 400 });
  if (m[2].length > 5_000_000) return Response.json({ error: "image too large" }, { status: 413 });

  const anthropic = new Anthropic();
  let text = "";
  try {
    const msg = await anthropic.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 200,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: m[1] as "image/jpeg", data: m[2] } },
          { type: "text", text:
            "This is a photo of a vehicle taken by a police officer. Find the Israeli licence plate " +
            "(usually yellow, 7 or 8 digits) and read its number exactly. " +
            'Reply with JSON only: {"plate":"<digits only, or empty if no plate is readable>","confidence":"high|medium|low"}. ' +
            "Never guess digits you cannot see clearly; if unsure, return an empty plate." },
        ],
      }],
    });
    text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  } catch {
    return Response.json({ error: "recognition failed" }, { status: 502 });
  }

  let plate = "", confidence = "low";
  try {
    const j = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    plate = String(j.plate || "").replace(/\D/g, "");
    confidence = ["high", "medium", "low"].includes(j.confidence) ? j.confidence : "low";
  } catch {}
  if (![7, 8].includes(plate.length)) return Response.json({ plate: "", confidence: "low" });
  return Response.json({ plate, confidence });
};

export const config: Config = { path: "/api/plate-ocr", method: "POST" };
