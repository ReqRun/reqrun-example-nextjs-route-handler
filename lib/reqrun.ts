import crypto from "node:crypto";

export function getReqRunBaseUrl() {
  return process.env.REQRUN_BASE_URL?.trim() || "https://api.reqrun.com";
}

export function getReqRunApiKey() {
  const apiKey = process.env.REQRUN_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("Missing REQRUN_API_KEY. Copy .env.example to .env.local and add your project key.");
  }

  return apiKey;
}

export function getReqRunSigningSecret() {
  const signingSecret = process.env.REQRUN_SIGNING_SECRET?.trim();

  if (!signingSecret) {
    throw new Error("Missing REQRUN_SIGNING_SECRET. Copy .env.example to .env.local and add the signing secret shown when you created the key.");
  }

  return signingSecret;
}

export function getSignedReqRunHeaders(path: string, method: "GET" | "POST", bodyString = "") {
  const timestamp = new Date().toISOString();
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const bodyHash = crypto.createHash("sha256").update(bodyString).digest("hex");
  const signaturePayload = [method, path, timestamp, nonce, bodyHash].join("\n");
  const signature = crypto.createHmac("sha256", getReqRunSigningSecret()).update(signaturePayload).digest("hex");

  return {
    Authorization: `Bearer ${getReqRunApiKey()}`,
    "X-ReqRun-Timestamp": timestamp,
    "X-ReqRun-Nonce": nonce,
    "X-ReqRun-Signature": `v1=${signature}`,
  };
}
