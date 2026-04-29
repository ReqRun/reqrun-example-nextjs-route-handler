import { NextResponse } from "next/server";
import { getReqRunApiKey, getReqRunBaseUrl } from "@/lib/reqrun";

export const runtime = "nodejs";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const response = await fetch(`${getReqRunBaseUrl()}/v1/requests/${id}`, {
      headers: {
        Authorization: `Bearer ${getReqRunApiKey()}`,
      },
    });

    const payload = await response.json();
    return NextResponse.json(payload, { status: response.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: { message, type: "server_error", code: "status_lookup_failed" } },
      { status: 500 },
    );
  }
}
