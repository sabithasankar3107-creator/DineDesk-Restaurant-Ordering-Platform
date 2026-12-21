import { NextResponse } from "next/server";

export function json(data, status = 200) {
  return NextResponse.json(data, { status });
}

export function error(message, status = 400, details) {
  return json({ error: message, ...(details ? { details } : {}) }, status);
}

export function safeError(errorValue, fallback = "Request failed") {
  console.error(errorValue);
  return error(fallback, 500);
}

export function parseJson(request) {
  return request.json().catch(() => null);
}
