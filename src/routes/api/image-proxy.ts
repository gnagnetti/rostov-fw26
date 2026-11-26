import { createFileRoute } from "@tanstack/react-router";

const ALLOWED_IMAGE_HOSTS = new Set([
  "cdn.jooraccess.com",
  "www.luisaspagnoli.it",
  "luisaspagnoli.it",
]);

export const Route = createFileRoute("/api/image-proxy")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const reqUrl = new URL(request.url);
        const rawUrl = (reqUrl.searchParams.get("url") ?? "").trim();
        if (!rawUrl) {
          return Response.json({ error: "Missing url query parameter" }, { status: 400 });
        }

        let parsed: URL;
        try {
          parsed = new URL(rawUrl);
        } catch {
          return Response.json({ error: "Invalid URL" }, { status: 400 });
        }

        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          return Response.json({ error: "Unsupported protocol" }, { status: 400 });
        }

        if (!ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) {
          return Response.json({ error: "Host not permitted for image proxy" }, { status: 403 });
        }

        try {
          const upstream = await fetch(parsed.toString(), {
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; LuisaSpagnoliAnalytics/1.0)",
            },
          });
          if (!upstream.ok) {
            return Response.json(
              { error: `Upstream returned ${upstream.status}` },
              { status: upstream.status },
            );
          }

          const contentType = upstream.headers.get("content-type") || "image/jpeg";
          const arrayBuf = await upstream.arrayBuffer();
          return new Response(arrayBuf, {
            status: 200,
            headers: {
              "Content-Type": contentType,
              "Cache-Control": "public, max-age=86400",
              "Access-Control-Allow-Origin": "*",
            },
          });
        } catch (err) {
          console.error("Image proxy error:", err);
          return Response.json({ error: "Failed to fetch upstream image" }, { status: 502 });
        }
      },
    },
  },
});