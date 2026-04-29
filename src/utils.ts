import type { IncomingMessage } from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";

export async function readJsonBody<T>(
  req: IncomingMessage,
  maxBytes: number,
): Promise<{ ok: true; data: T; raw: string } | { ok: false; error: string }> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on("data", (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        req.destroy();
        resolve({ ok: false, error: "payload_too_large" });
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf-8");
        const data = JSON.parse(raw) as T;
        resolve({ ok: true, data, raw });
      } catch {
        resolve({ ok: false, error: "invalid_json" });
      }
    });

    req.on("error", () => {
      resolve({ ok: false, error: "read_error" });
    });
  });
}

// Verify Channel Talk webhook HMAC-SHA256 signature.
// Channel Talk signs the raw request body with the access secret.
// Header: x-signature (hex-encoded SHA256, optionally prefixed with "sha256=").
export function verifyWebhookSignature(body: string, secret: string, signature: string): boolean {
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  const actual = signature.startsWith("sha256=") ? signature.slice(7) : signature;
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(Buffer.from(expected, "utf-8"), Buffer.from(actual, "utf-8"));
}
