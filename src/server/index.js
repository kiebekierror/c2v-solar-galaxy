import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { startRender } from "./render.js";

// =====================================================
// Resolve paths (ESM safe)
// =====================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// project root
const ROOT = process.cwd();

// =====================================================
// MIME types (IMPORTANT for module script loading)
// =====================================================

const MIME = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".json": "application/json"
};

// =====================================================
// Helper: get content type
// =====================================================

function getContentType(filePath) {
    const ext = path.extname(filePath);
    return MIME[ext] || "text/plain";
}

// =====================================================
// Server
// =====================================================

const server = http.createServer((req, res) => {

    // ---------------------------------------------
    // CORS (needed for fetch from browser)
    // ---------------------------------------------
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    // =====================================================
    // API: render trigger
    // =====================================================

    if (req.method === "POST" && req.url === "/render") {

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                const data = JSON.parse(body || "{}");

                startRender(data);

                res.writeHead(200, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify({
                    status: "started"
                }));

            } catch (err) {

                res.writeHead(500, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify({
                    error: "invalid json"
                }));
            }
        });

        return;
    }

    // =====================================================
    // ROUTING
    // =====================================================

    let filePath = req.url;

    // root → browser entry
    if (filePath === "/") {
        filePath = "/src/browser/index.html";
    }

    // normalize path
    const fullPath = path.join(ROOT, filePath);

    // =====================================================
    // SECURITY: prevent path traversal
    // =====================================================

    if (!fullPath.startsWith(ROOT)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }

    // =====================================================
    // STATIC FILE SERVE
    // =====================================================

    fs.readFile(fullPath, (err, data) => {

        if (err) {
            res.writeHead(404, {
                "Content-Type": "text/plain"
            });
            res.end("Not found");
            return;
        }

        res.writeHead(200, {
            "Content-Type": getContentType(fullPath),

            // IMPORTANT: avoid caching module issues on mobile dev
            "Cache-Control": "no-cache"
        });

        res.end(data);
    });
});

// =====================================================
// Start server
// =====================================================

server.listen(3000, () => {
    console.log("🚀 server running → http://localhost:3000");
});
