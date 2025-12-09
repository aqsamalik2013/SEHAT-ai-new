import { NextResponse } from "next/server";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

// Extract medicine name from query
function extractMedicineName(query: string): string {
  const lines = query.split('\n');
  const firstLine = lines[0]?.trim() || query.trim();
  // Try to extract medicine name (first word or common patterns)
  const match = firstLine.match(/(?:Medicine|Drug|Name)[:\s]+([A-Za-z]+)/i) || 
                firstLine.match(/^([A-Za-z]+(?:\s+[A-Za-z]+)?)/);
  return match ? match[1] : firstLine.split(/\s+/)[0] || "Medicine";
}

// Generate structured mock response
function generateMockResponse(medicineName: string): string {
  const name = extractMedicineName(medicineName);
  return `About ${name}

Purpose / Use Case
${name} is commonly used for pain relief and reducing fever. It helps manage mild to moderate pain and can reduce inflammation.

How It Works
This medicine works by blocking certain chemicals in the body that cause pain and fever. It acts quickly and is generally well-tolerated.

Possible Side Effects
• Dizziness
• Nausea
• Mild stomach discomfort
• Headache (rare)

Safety Note
Always follow your doctor's prescription. Do not exceed recommended dosage. Consult a healthcare provider if you experience severe side effects or have underlying health conditions.`;
}

export async function POST(req: Request) {
  const { query } = await req.json();
  const apiKey = process.env.OPENAI_API_KEY;

  if (!query || typeof query !== "string") {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  const medicineName = extractMedicineName(query);
  const mockResponse = generateMockResponse(medicineName);

  // If no API key, return mock immediately
  if (!apiKey) {
    return NextResponse.json({ result: mockResponse, mock: true });
  }

  const prompt = `You are an AI Healthcare Assistant. The user asked about: "${query}"

Format your response EXACTLY as follows:

About [Medicine Name]

Purpose / Use Case
[Brief explanation of what it's used for]

How It Works
[Simple explanation of mechanism]

Possible Side Effects
• [Side effect 1]
• [Side effect 2]
• [Side effect 3]

Safety Note
[Important safety information - NO specific dosage recommendations]

Keep it concise, clear, and professional. Use simple language.`;

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful medical explainer. Be concise, cautious, and follow the exact format requested." },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("OpenAI error:", text);
      return NextResponse.json({ result: mockResponse, mock: true });
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content ?? mockResponse;
    return NextResponse.json({ result });
  } catch (error) {
    console.error("Explain medicine failed:", error);
    return NextResponse.json({ result: mockResponse, mock: true });
  }
}

