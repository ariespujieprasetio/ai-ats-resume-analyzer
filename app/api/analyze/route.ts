export const runtime = "nodejs";

import { parsePdf } from "@/lib/pdfParser";
import { openai } from "@/lib/openai";

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as File;
  const role = formData.get("role") as string;

  if (!file || !role) {
    return Response.json({ error: "Missing file or role" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const resumeText = await parsePdf(buffer);

  const prompt = `
You are an ATS system.

Analyze the resume below for the role: ${role}

Return ONLY valid JSON without markdown, explanation, or backticks.

Format:
{
  "atsScore": number,
  "missingKeywords": string[],
  "weakPoints": string[],
  "improvedPoints": string[],
  "summary": string
}

Resume:
${resumeText}
`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
  });

  const raw = completion.choices[0].message.content ?? "";

  // 🔥 Clean markdown wrapper if exists
  const cleaned = raw
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    return Response.json(parsed);
  } catch (err) {
    console.error("JSON Parse Error:", cleaned);
    return Response.json(
      { error: "Invalid AI response format" },
      { status: 500 }
    );
  }
}