import { parseTokenFromCookieHeader } from "@/src/features/auth/token";

function getBackendOrigin() {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ?? process.env.API_PROXY_TARGET;
  if (!apiUrl) return null;

  try {
    return new URL(apiUrl).origin;
  } catch {
    return null;
  }
}

function getFilename(pathname: string, fallbackName?: string | null) {
  const segment = pathname.split("/").filter(Boolean).at(-1);
  const raw = segment && segment.includes(".") ? segment : fallbackName || segment || "document.pdf";
  try {
    return decodeURIComponent(raw).replace(/[\r\n"\\]/g, "_");
  } catch {
    return "document.pdf";
  }
}

export async function GET(request: Request) {
  const backendOrigin = getBackendOrigin();
  const { searchParams } = new URL(request.url);
  const requestedUrl = searchParams.get("url");
  const requestedName = searchParams.get("name");

  if (!backendOrigin || !requestedUrl) {
    return Response.json({ message: "الملف غير متاح." }, { status: 400 });
  }

  let fileUrl: URL;
  try {
    fileUrl = new URL(requestedUrl, backendOrigin);
  } catch {
    return Response.json({ message: "الملف غير متاح." }, { status: 400 });
  }

  if (fileUrl.origin !== backendOrigin) {
    return Response.json({ message: "الملف غير متاح." }, { status: 400 });
  }

  try {
    const headers = new Headers({ Accept: "*/*" });
    const token = parseTokenFromCookieHeader(
      request.headers.get("cookie") ?? "",
    );
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    const upstream = await fetch(fileUrl, {
      headers,
      cache: "no-store",
      redirect: "manual",
    });

    if (!upstream.ok || !upstream.body) {
      return Response.json(
        { message: "تعذر تحميل الملف." },
        { status: upstream.status || 502 },
      );
    }

    const rawContentType =
      upstream.headers.get("content-type") ?? "application/pdf";
    const contentType =
      rawContentType.toLowerCase().startsWith("text/") &&
      !rawContentType.toLowerCase().includes("charset=")
        ? `${rawContentType}; charset=utf-8`
        : rawContentType;

    const responseHeaders = new Headers({
      "Content-Type": contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });

    if (searchParams.get("download") === "1") {
      const filename = getFilename(fileUrl.pathname, requestedName);
      responseHeaders.set(
        "Content-Disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      );
    }

    const contentLength = upstream.headers.get("content-length");
    if (contentLength) {
      responseHeaders.set("Content-Length", contentLength);
    }

    return new Response(upstream.body, {
      status: 200,
      headers: responseHeaders,
    });
  } catch {
    return Response.json({ message: "تعذر تحميل الملف." }, { status: 502 });
  }
}
