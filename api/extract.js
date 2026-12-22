export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is missing in Vercel Environment Variables."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const { text, rawText, prompt, fileBase64, base64, data, mimeType, fileType } = body;

    const inputText = (text || rawText || prompt || "").toString().trim();
    const rawFile = fileBase64 || base64 || data || "";
    const cleanBase64 = typeof rawFile === "string" && rawFile.includes(",")
      ? rawFile.split(",")[1]
      : rawFile;
    const resolvedMime = mimeType || fileType || "image/jpeg";

    if (!inputText && !cleanBase64) {
      return res.status(400).json({ error: "No text or file provided to extract." });
    }

    const parts = [
      {
        text: `You are HIVE_, an assistant that extracts renewal and expiry details from documents and messages.
Return ONLY valid JSON with these exact keys (use null if a field is missing):
{
  "title": "short document or renewal name",
  "category": "visa | emirates_id | passport | vehicle | insurance | lease | subscription | utility | other",
  "expiry_date": "YYYY-MM-DD",
  "amount": "number or null",
  "currency": "AED or other 3-letter code or null",
  "family_member": "person name or null",
  "provider": "company/authority name or null",
  "notes": "brief useful details or null"
}
${inputText ? `\nUser text:\n${inputText}` : ""}`
      }
    ];

    if (cleanBase64) {
      parts.push({
        inlineData: {
          mimeType: resolvedMime,
          data: cleanBase64
        }
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json"
          }
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      const apiMsg = result?.error?.message || `Gemini API error (${response.status})`;
      return res.status(response.status).json({ error: apiMsg, details: result });
    }

    const raw =
      result?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";

    if (!raw) {
      return res.status(502).json({ error: "Gemini returned an empty response." });
    }

    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();

    let parsed = null;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return res.status(200).json({ raw: cleaned });
    }

    return res.status(200).json({ ...parsed, raw: cleaned });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || "Unexpected server error in /api/extract."
    });
  }
}
