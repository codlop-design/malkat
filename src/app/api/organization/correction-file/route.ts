import { parseTokenFromCookieHeader } from "@/src/features/auth/token";

function getBackendOrigin() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return null;

  try {
    return new URL(apiUrl).origin;
  } catch {
    return null;
  }
}

function getFilename(pathname: string) {
  const segment = pathname.split("/").filter(Boolean).at(-1) ?? "attachment";
  try {
    return decodeURIComponent(segment).replace(/[\r\n"\\]/g, "_");
  } catch {
    return "attachment";
  }
}

function parseByteRange(value: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if (!match || size <= 0) return null;

  const startValue = match[1];
  const endValue = match[2];
  if (!startValue && !endValue) return null;

  if (!startValue) {
    const suffixLength = Number(endValue);
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) return null;
    return { start: Math.max(size - suffixLength, 0), end: size - 1 };
  }

  const start = Number(startValue);
  const requestedEnd = endValue ? Number(endValue) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(requestedEnd) || start >= size || requestedEnd < start) {
    return { unsatisfiable: true as const };
  }

  return { start, end: Math.min(requestedEnd, size - 1) };
}

export async function GET(request: Request) {
  const backendOrigin = getBackendOrigin();
  const requestedUrl = new URL(request.url).searchParams.get("url");

  if (!backendOrigin || !requestedUrl) {
    return Response.json({ message: "الملف غير متاح." }, { status: 400 });
  }

  let fileUrl: URL;
  try {
    fileUrl = new URL(requestedUrl, backendOrigin);
  } catch {
    return Response.json({ message: "الملف غير متاح." }, { status: 400 });
  }

  const isAllowedPath = fileUrl.pathname.startsWith("/storage/") || fileUrl.pathname.startsWith("/course-demo/");
  if (fileUrl.origin !== backendOrigin || !isAllowedPath) {
    return Response.json({ message: "الملف غير متاح." }, { status: 400 });
  }

  try {
    const headers = new Headers({ Accept: "*/*" });
    const token = parseTokenFromCookieHeader(request.headers.get("cookie") ?? "");
    const range = request.headers.get("range");
    if (token) headers.set("authorization", `Bearer ${token}`);
    if (range) headers.set("range", range);

    const upstream = await fetch(fileUrl, { headers, cache: "no-store", redirect: "manual" });
    if (!upstream.ok || !upstream.body) {
      return Response.json({ message: "تعذر تحميل الملف." }, { status: upstream.status || 502 });
    }

    const rawContentType =
      upstream.headers.get("content-type") ?? "application/octet-stream";
    const contentType =
      rawContentType.toLowerCase().startsWith("text/") &&
      !rawContentType.toLowerCase().includes("charset=")
        ? `${rawContentType}; charset=utf-8`
        : rawContentType;

    const responseHeaders = new Headers({
      "Content-Type": contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Accept-Ranges": "bytes",
    });
    const isDownload = new URL(request.url).searchParams.get("download") === "1";
    if (isDownload) {
      responseHeaders.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(getFilename(fileUrl.pathname))}`);
    }

    if (upstream.status === 206) {
      for (const header of ["content-range", "content-length"]) {
        const value = upstream.headers.get(header);
        if (value) responseHeaders.set(header, value);
      }
      return new Response(upstream.body, { status: 206, headers: responseHeaders });
    }

    if (range) {
      const bytes = new Uint8Array(await upstream.arrayBuffer());
      const byteRange = parseByteRange(range, bytes.byteLength);
      if (byteRange && "unsatisfiable" in byteRange) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${bytes.byteLength}`, "Accept-Ranges": "bytes" },
        });
      }
      if (byteRange) {
        const body = bytes.slice(byteRange.start, byteRange.end + 1);
        responseHeaders.set("Content-Range", `bytes ${byteRange.start}-${byteRange.end}/${bytes.byteLength}`);
        responseHeaders.set("Content-Length", String(body.byteLength));
        return new Response(body, { status: 206, headers: responseHeaders });
      }
      responseHeaders.set("Content-Length", String(bytes.byteLength));
      return new Response(bytes, { status: 200, headers: responseHeaders });
    }

    const contentLength = upstream.headers.get("content-length");
    if (contentLength) responseHeaders.set("Content-Length", contentLength);

    return new Response(upstream.body, { status: 200, headers: responseHeaders });
  } catch {
    return Response.json({ message: "تعذر تحميل الملف." }, { status: 502 });
  }
}
