import "server-only";
import { AuthRateLimitError, enforceAuthRateLimit } from "@/lib/auth-rate-limit";

const maximumRequestBytes = 16 * 1024;

export function jsonResponse(body, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

export function getApplicationOrigin() {
  const applicationUrl = process.env.NEXTAUTH_URL;

  if (!applicationUrl) {
    throw new Error("NEXTAUTH_URL must be configured.");
  }

  const url = new URL(applicationUrl);
  const isLocalHttp =
    url.protocol === "http:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1");

  if (
    url.username ||
    url.password ||
    (url.protocol !== "https:" &&
      !(process.env.NODE_ENV !== "production" && isLocalHttp))
  ) {
    throw new Error("NEXTAUTH_URL must use HTTPS outside local development.");
  }

  return url.origin;
}

export function hasSameOrigin(request) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  const applicationOrigin = getApplicationOrigin();

  try {
    return new URL(origin).origin === applicationOrigin;
  } catch (error) {
    if (error instanceof TypeError) {
      return false;
    }

    throw error;
  }
}

export async function getRateLimitResponse({ headers, action, identifier }) {
  try {
    await enforceAuthRateLimit({ headers, action, identifier });
    return null;
  } catch (error) {
    if (!(error instanceof AuthRateLimitError)) {
      throw error;
    }

    return jsonResponse(
      { error: "Too many attempts. Please wait before trying again." },
      429,
      { "Retry-After": String(error.retryAfter) },
    );
  }
}

export function createEmailActionUrl(path, token) {
  const url = new URL(path, getApplicationOrigin());
  url.searchParams.set("token", token);
  return url.toString();
}

export async function readJsonBody(request) {
  const contentType = (request.headers.get("content-type") || "")
    .split(";", 1)[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return {
      ok: false,
      status: 415,
      message: "Send the request as JSON.",
    };
  }

  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > maximumRequestBytes) {
    return {
      ok: false,
      status: 413,
      message: "The request is too large.",
    };
  }

  const reader = request.body?.getReader();

  if (!reader) {
    return {
      ok: false,
      status: 400,
      message: "The request body is invalid.",
    };
  }

  const chunks = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    totalBytes += value.byteLength;

    if (totalBytes > maximumRequestBytes) {
      await reader.cancel();
      return {
        ok: false,
        status: 413,
        message: "The request is too large.",
      };
    }

    chunks.push(value);
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { ok: true, data: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return {
        ok: false,
        status: 400,
        message: "The request body is invalid.",
      };
    }

    throw error;
  }
}
