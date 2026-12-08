export type JsonBodyResult =
  | { ok: true; value: unknown }
  | { ok: false; code: "BODY_TOO_LARGE" | "INVALID_JSON" };

export const readJsonBody = async (
  request: Request,
  maxBytes: number,
): Promise<JsonBodyResult> => {
  const declaredLength = Number(request.headers.get("content-length"));
  if (declaredLength > maxBytes) {
    await request.body?.cancel();
    return { ok: false, code: "BODY_TOO_LARGE" };
  }

  if (!request.body) return { ok: false, code: "INVALID_JSON" };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return { ok: false, code: "BODY_TOO_LARGE" };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, code: "INVALID_JSON" };
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { ok: true, value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ok: false, code: "INVALID_JSON" };
  }
};
