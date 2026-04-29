import { NextRequest, NextResponse } from "next/server";
import { getReqRunApiKey, getReqRunBaseUrl } from "@/lib/reqrun";

export const runtime = "nodejs";

type RunBody = {
  prompt?: string;
  jobId?: string;
  wait?: boolean;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RunBody;
    const prompt = body.prompt?.trim();

    if (!prompt) {
      return NextResponse.json(
        { error: { message: "prompt is required", type: "invalid_request", code: "missing_prompt" } },
        { status: 400 },
      );
    }

    const response = await fetch(`${getReqRunBaseUrl()}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getReqRunApiKey()}`,
      },
      body: JSON.stringify({
        model: "gpt-5-nano",
        messages: [
          { role: "system", content: "Return concise, useful output." },
          { role: "user", content: prompt },
        ],
        wait: body.wait === true,
        idempotency_key: body.jobId?.trim() || `nextjs-${crypto.randomUUID()}`,
      }),
    });

    const payload = await response.json();
    return NextResponse.json(payload, { status: response.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: { message, type: "server_error", code: "route_handler_failed" } },
      { status: 500 },
    );
  }
}
