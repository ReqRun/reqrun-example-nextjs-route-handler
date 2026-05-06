import { NextRequest, NextResponse } from "next/server";
import { getReqRunBaseUrl, getSignedReqRunHeaders } from "@/lib/reqrun";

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

    const path = "/v1/chat/completions";
    const reqRunPayload = {
      model: "gpt-5-nano",
      messages: [
        { role: "system", content: "Return concise, useful output." },
        { role: "user", content: prompt },
      ],
      wait: body.wait === true,
      idempotency_key: body.jobId?.trim() || `nextjs-${crypto.randomUUID()}`,
    };
    const bodyString = JSON.stringify(reqRunPayload);

    const response = await fetch(`${getReqRunBaseUrl()}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getSignedReqRunHeaders(path, "POST", bodyString),
      },
      body: bodyString,
    });

    const responsePayload = await response.json();
    return NextResponse.json(responsePayload, { status: response.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: { message, type: "server_error", code: "route_handler_failed" } },
      { status: 500 },
    );
  }
}
