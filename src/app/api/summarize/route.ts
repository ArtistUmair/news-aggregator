import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "AI summaries are disabled because OPENAI_API_KEY is not configured." }, { status: 503 });
  }

  const body = (await request.json()) as {
    title?: string;
    description?: string;
    contentPreview?: string;
  };

  const articleText = [body.title, body.description, body.contentPreview].filter(Boolean).join("\n");
  if (!articleText.trim()) {
    return NextResponse.json({ error: "Article text is required." }, { status: 400 });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_SUMMARY_MODEL || "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content: "Create concise, neutral news summaries. Return exactly three short bullet points."
          },
          {
            role: "user",
            content: `Summarize this news article in 3 bullets:\n\n${articleText.slice(0, 5000)}`
          }
        ]
      })
    });

    if (!response.ok) {
      return NextResponse.json({ error: "AI summary request failed." }, { status: response.status });
    }

    const data = (await response.json()) as {
      output_text?: string;
      output?: Array<{ content?: Array<{ text?: string }> }>;
    };

    const text = data.output_text || data.output?.flatMap((item) => item.content || []).map((item) => item.text).filter(Boolean).join("\n") || "";
    const bullets = text
      .split(/\n+/)
      .map((line) => line.replace(/^[-*\d.\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 3);

    return NextResponse.json({ bullets });
  } catch {
    return NextResponse.json({ error: "AI summary service is unavailable." }, { status: 500 });
  }
}
