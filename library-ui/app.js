/* Observer Pattern: Shows notifications in the UI */
class LibraryObserver {
    update(message, isError) {
        const div = document.getElementById("notifications");
        const p = document.createElement("p");
        p.textContent = message;
        if (isError) p.classList.add("error");
        div.appendChild(p);
        setTimeout(() => p.remove(), 4000);
    }
}

/* Facade Pattern: Hides complexity of calling Java + Node.js APIs */
class LibraryFacade {
    constructor() {
        this.observers = [];
    }

    addObserver(obs) { this.observers.push(obs); }

    notify(message, isError) {
        this.observers.forEach(obs => obs.update(message, isError));
    }

    async addBook(title, author) {
        try {
            const res = await fetch(`http://localhost:8081/books?title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}`, { method: "POST" });
            if (!res.ok) throw new Error("Java server error");
            this.notify(`Book "${title}" added!`, false);
            await loadBooks();
        } catch (e) {
            this.notify("Error: Is the Java server running? " + e.message, true);
        }
    }

    async borrowBook(id) {
        try {
            const res = await fetch(`http://localhost:8081/borrow?id=${id}`, { method: "POST" });
            const data = await res.json();
            if (data.error) { this.notify("Cannot borrow: " + data.error, true); }
            else { this.notify(`Book ${id} borrowed.`, false); }
            await loadBooks();
        } catch (e) {
            this.notify("Error borrowing book.", true);
        }
    }

    async returnBook(id) {
        try {
            const res = await fetch(`http://localhost:8081/return?id=${id}`, { method: "POST" });
            const data = await res.json();
            if (data.error) { this.notify("Cannot return: " + data.error, true); }
            else { this.notify(`Book ${id} returned.`, false); }
            await loadBooks();
        } catch (e) {
            this.notify("Error returning book.", true);
        }
    }
}

/* Singleton Pattern: Only one LibraryManager instance */
class LibraryManager {
    constructor() {
        if (!LibraryManager.instance) {
            this.facade = new LibraryFacade();
            this.facade.addObserver(new LibraryObserver());
            LibraryManager.instance = this;
        }
        return LibraryManager.instance;
    }
    getFacade() { return this.facade; }
}

// Single instance
const manager = new LibraryManager();

// Add Book button
async function addBook() {
    const title  = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    if (!title) { alert("Please enter a book title."); return; }
    await manager.getFacade().addBook(title, author || "Unknown");
    document.getElementById("bookTitle").value = "";
    document.getElementById("bookAuthor").value = "";
}

// Pagination State
let currentBooksList = [];
let currentPage = 1;
const booksPerPage = 5; // Show exactly 5 books per page to avoid scrolling

// Load all books from Java component
async function loadBooks() {
    try {
        const res = await fetch("http://localhost:8081/books");
        currentBooksList = await res.json();
        currentPage = 1;
        displayBooksPage();
    } catch (e) {
        document.getElementById("bookTable").innerHTML =
            "<tr><td colspan='5' style='color:red; text-align: center;'>Could not connect. Make sure Java and Node.js servers are running.</td></tr>";
        document.getElementById("paginationBar").innerHTML = "";
    }
}

// Search books via Node.js component (Strategy Pattern)
async function searchBooks() {
    const query    = document.getElementById("searchQuery").value.trim();
    const strategy = document.getElementById("searchStrategy").value;
    if (!query) { loadBooks(); return; }

    try {
        // Step 1: Get all books from Java
        const javaRes = await fetch("http://localhost:8081/books");
        const books = await javaRes.json();

        // Step 2: Send to Node.js for searching (Strategy Pattern)
        const pyRes = await fetch(`http://localhost:8082/search?strategy=${strategy}&q=${encodeURIComponent(query)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(books)
        });
        currentBooksList = await pyRes.json();
        currentPage = 1;
        displayBooksPage();
        manager.getFacade().notify(`Found ${currentBooksList.length} book(s) matching "${query}"`, false);
    } catch (e) {
        manager.getFacade().notify("Search error: " + e.message, true);
    }
}

// Reset search input and show all books
function resetSearch() {
    document.getElementById("searchQuery").value = "";
    loadBooks();
}

// Display books for the current page & generate context-aware buttons
function displayBooksPage() {
    const tbody = document.getElementById("bookTable");
    tbody.innerHTML = "";

    const totalBooks = currentBooksList.length;

    if (totalBooks === 0) {
        tbody.innerHTML = "<tr><td colspan='5' style='text-align:center;color:#94a3b8;padding: 30px;'>No books found.</td></tr>";
        document.getElementById("paginationBar").innerHTML = "";
        return;
    }

    // Calculate slicing bounds
    const startIndex = (currentPage - 1) * booksPerPage;
    const endIndex = Math.min(startIndex + booksPerPage, totalBooks);
    const pageBooks = currentBooksList.slice(startIndex, endIndex);

    // Render book rows with context-aware buttons
    pageBooks.forEach(book => {
        const row = document.createElement("tr");
        const statusClass = book.available ? "badge available" : "badge borrowed";
        const statusText  = book.available ? "✅ Available" : "📕 Borrowed";
        
        // Context-aware action button: only show the appropriate action to reduce visual noise!
        const actionButton = book.available 
            ? `<button class="action-btn borrow-action" onclick="borrowBook('${book.id}')">Borrow</button>`
            : `<button class="action-btn return-action" onclick="returnBook('${book.id}')">Return</button>`;

        row.innerHTML = `
            <td style="font-weight: 600; color: #818cf8;">${book.id}</td>
            <td style="font-weight: 500;">${book.title}</td>
            <td style="color: #94a3b8;">${book.author}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
            <td style="text-align: center;">${actionButton}</td>
        `;
        tbody.appendChild(row);
    });

    // Render pagination bar
    renderPaginationBar(totalBooks, startIndex + 1, endIndex);
}

// Generate pagination UI elements
function renderPaginationBar(total, start, end) {
    const paginationBar = document.getElementById("paginationBar");
    const totalPages = Math.ceil(total / booksPerPage);

    paginationBar.innerHTML = `
        <div class="pagination-info">
            Showing <b>${start}</b> to <b>${end}</b> of <b>${total}</b> Books
        </div>
        <div class="pagination-btns">
            <button class="page-btn" id="prevPageBtn" onclick="changePage(-1)" ${currentPage === 1 ? 'disabled' : ''}>
                &larr; Prev
            </button>
            <button class="page-btn" id="nextPageBtn" onclick="changePage(1)" ${currentPage === totalPages ? 'disabled' : ''}>
                Next &rarr;
            </button>
        </div>
    `;
}

// Change page handler
function changePage(direction) {
    currentPage += direction;
    displayBooksPage();
}

async function borrowBook(id) { await manager.getFacade().borrowBook(id); }
async function returnBook(id) { await manager.getFacade().returnBook(id); }

// Load on page open
loadBooks();
