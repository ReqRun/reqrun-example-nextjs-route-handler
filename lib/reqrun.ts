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
