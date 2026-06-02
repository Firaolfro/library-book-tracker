import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import java.io.*;
import java.net.InetSocketAddress;
import java.util.List;

// BookServer.java - HTTP Server for the Book Catalog Component (Port 8081)
// GET  /books              -> list all books
// POST /books?title=X&author=Y -> add a book
// POST /borrow?id=X        -> borrow a book
// POST /return?id=X        -> return a book

public class BookServer {

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(8081), 0);
        server.createContext("/books",  BookServer::handleBooks);
        server.createContext("/borrow", BookServer::handleBorrow);
        server.createContext("/return", BookServer::handleReturn);
        server.setExecutor(null);
        System.out.println("Book Catalog Component running on http://localhost:8081");
        server.start();
    }

    static void handleBooks(HttpExchange ex) throws IOException {
        addCors(ex);
        if (ex.getRequestMethod().equals("OPTIONS")) { ex.sendResponseHeaders(204, -1); return; }

        if (ex.getRequestMethod().equals("GET")) {
            // Iterator Pattern: loop through all books to build JSON
            List<Book> books = BookCatalog.getInstance().getAllBooks();
            StringBuilder json = new StringBuilder("[");
            for (int i = 0; i < books.size(); i++) {
                json.append(books.get(i).toJson());
                if (i < books.size() - 1) json.append(",");
            }
            json.append("]");
            respond(ex, 200, json.toString());

        } else if (ex.getRequestMethod().equals("POST")) {
            String query  = ex.getRequestURI().getQuery();
            String title  = getParam(query, "title");
            String author = getParam(query, "author");
            if (title == null) { respond(ex, 400, "{\"error\":\"title required\"}"); return; }
            Book b = BookFactory.createBook(title, author != null ? author : "Unknown");
            BookCatalog.getInstance().addBook(b.getTitle(), b.getAuthor());
            System.out.println("Added book: " + title + " by " + author);
            respond(ex, 201, "{\"status\":\"added\"}");
        }
    }

    static void handleBorrow(HttpExchange ex) throws IOException {
        addCors(ex);
        if (ex.getRequestMethod().equals("OPTIONS")) { ex.sendResponseHeaders(204, -1); return; }
        String id = getParam(ex.getRequestURI().getQuery(), "id");
        boolean ok = BookCatalog.getInstance().borrowBook(id);
        if (ok) System.out.println("Borrowed book: " + id);
        respond(ex, ok ? 200 : 400, ok ? "{\"status\":\"borrowed\"}" : "{\"error\":\"not available\"}");
    }

    static void handleReturn(HttpExchange ex) throws IOException {
        addCors(ex);
        if (ex.getRequestMethod().equals("OPTIONS")) { ex.sendResponseHeaders(204, -1); return; }
        String id = getParam(ex.getRequestURI().getQuery(), "id");
        boolean ok = BookCatalog.getInstance().returnBook(id);
        if (ok) System.out.println("Returned book: " + id);
        respond(ex, ok ? 200 : 400, ok ? "{\"status\":\"returned\"}" : "{\"error\":\"already available\"}");
    }

    // ── Helpers ──────────────────────────────────────

    static void respond(HttpExchange ex, int code, String body) throws IOException {
        byte[] bytes = body.getBytes("UTF-8");
        ex.getResponseHeaders().set("Content-Type", "application/json");
        ex.sendResponseHeaders(code, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.getResponseBody().close();
    }

    static void addCors(HttpExchange ex) {
        ex.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        ex.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        ex.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
    }

    static String getParam(String query, String key) {
        if (query == null) return null;
        for (String p : query.split("&")) {
            String[] kv = p.split("=", 2);
            if (kv.length == 2 && kv[0].equals(key))
                return kv[1].replace("+", " ");
        }
        return null;
    }
}
