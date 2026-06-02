/*
 * borrow_server.js - Component 2: Borrow/Search Handler (Port 8082)
 * Strategy Pattern: search books by Title or by Author
 */

const http = require('http');
const url = require('url');

// Strategy Pattern: different search strategies
function search_by_title(books, query) {
    const q = (query || "").toLowerCase();
    return books.filter(b => (b.title || "").toLowerCase().includes(q));
}

function search_by_author(books, query) {
    const q = (query || "").toLowerCase();
    return books.filter(b => (b.author || "").toLowerCase().includes(q));
}

const server = http.createServer((req, res) => {
    // Enable CORS headers so the browser web app can communicate with this service
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    // Handle CORS preflight options request
    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.method === "POST") {
        let body = "";
        
        // Read books list from request body chunk by chunk
        req.on("data", chunk => {
            body += chunk;
        });

        // Once the entire body is read
        req.on("end", () => {
            try {
                const books = JSON.parse(body || "[]");
                
                // Get strategy and query from URL: /search?strategy=title&q=hello
                const parsedUrl = url.parse(req.url, true);
                const strategy = parsedUrl.query.strategy || "title";
                const query = parsedUrl.query.q || "";

                let result;
                if (strategy === "author") {
                    result = search_by_author(books, query);
                } else {
                    result = search_by_title(books, query);
                }

                console.log(`[Search] Search by ${strategy} for '${query}' -> ${result.length} results`);

                // Send the filtered books back as a JSON response
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(result));
            } catch (err) {
                console.error("[Search] Error processing request:", err);
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Invalid JSON input" }));
            }
        });
    } else {
        // Return 404 for any other request method/route
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Not Found" }));
    }
});

const PORT = 8082;
server.listen(PORT, () => {
    console.log(`Borrow/Search Service (Node.js) running on http://localhost:${PORT}`);
});
