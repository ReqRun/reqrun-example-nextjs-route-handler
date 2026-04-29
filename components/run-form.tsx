"use client";

import { useMemo, useState } from "react";

type AsyncResponse = {
  id: string;
  object: "chat.completion.async";
  status: "queued" | "processing" | "retrying" | "failed";
  created: number;
};

type CompletedResponse = {
  id: string;
  object: "chat.completion";
};

type StatusResponse = {
  id: string;
  status: "queued" | "processing" | "completed" | "retrying" | "failed";
  attempts: number;
  result: unknown | null;
  last_error_code: string | null;
};

function isAsyncResponse(value: unknown): value is AsyncResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "object" in value &&
    (value as { object?: string }).object === "chat.completion.async"
  );
}

function isCompletedResponse(value: unknown): value is CompletedResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "object" in value &&
    (value as { object?: string }).object === "chat.completion"
  );
}

export function RunForm() {
  const [prompt, setPrompt] = useState("Summarize why durable request execution matters for AI agents.");
  const [jobId, setJobId] = useState("nextjs-demo-job-001");
  const [wait, setWait] = useState<"true" | "false">("false");
  const [loading, setLoading] = useState(false);
  const [responseJson, setResponseJson] = useState("");
  const [requestId, setRequestId] = useState<string | null>(null);

  const canPoll = useMemo(() => Boolean(requestId), [requestId]);

  async function submit() {
    setLoading(true);
    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          jobId,
          wait: wait === "true",
        }),
      });

      const payload = (await response.json()) as unknown;
      setResponseJson(JSON.stringify(payload, null, 2));

      if (isAsyncResponse(payload)) {
        setRequestId(payload.id);
      } else if (isCompletedResponse(payload)) {
        setRequestId(payload.id);
      } else {
        setRequestId(null);
      }
    } finally {
      setLoading(false);
    }
  }

  async function pollStatus() {
    if (!requestId) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/requests/${requestId}`);
      const payload = (await response.json()) as StatusResponse | Record<string, unknown>;
      setResponseJson(JSON.stringify(payload, null, 2));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel-grid">
      <section className="panel stack">
        <div>
          <span className="pill">Runnable example</span>
        </div>
        <label>
          Prompt
          <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} />
        </label>
        <label>
          Idempotency key
          <input value={jobId} onChange={(event) => setJobId(event.target.value)} />
        </label>
        <label>
          Execution mode
          <select value={wait} onChange={(event) => setWait(event.target.value as "true" | "false")}>
            <option value="false">wait=false, return async request id</option>
            <option value="true">wait=true, try for a completed response</option>
          </select>
        </label>
        <div className="button-row">
          <button onClick={submit} disabled={loading}>
            {loading ? "Submitting..." : "Send through ReqRun"}
          </button>
          <button className="secondary" onClick={pollStatus} disabled={loading || !canPoll}>
            Check request status
          </button>
        </div>
        <p className="muted">
          The browser talks only to your local Next.js route handlers. The ReqRun API key stays server-side.
        </p>
      </section>

      <section className="panel stack">
        <div>
          <h2>What this app proves</h2>
          <p className="muted">
            You can keep app auth and browser state in Next.js, then use ReqRun as the reliability layer for the
            actual model request.
          </p>
        </div>
        <ul className="hint-list">
          <li>POST to ReqRun from a route handler, not from the browser.</li>
          <li>Use idempotency keys for retried logical jobs.</li>
          <li>Store the returned <code>rr_...</code> request id when you use async mode.</li>
          <li>Poll status from another route when the browser or app needs progress later.</li>
        </ul>
        <div className="response-shell">
          <pre>{responseJson || '{\n  "tip": "Submit a request to see the ReqRun response here."\n}'}</pre>
        </div>
      </section>
    </div>
  );
}
