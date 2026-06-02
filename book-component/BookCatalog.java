import java.util.ArrayList;
import java.util.List;

// BookCatalog.java - Singleton Pattern
// ONE instance holds all books in memory

public class BookCatalog {

    private static BookCatalog instance;
    private List<Book> books = new ArrayList<>();
    private int nextId = 1;

    private BookCatalog() {
        // Pre-load some sample books (Computer Science + Ethiopian Literature Classics)
        addBook("Clean Code", "Robert C. Martin");
        addBook("The Pragmatic Programmer", "Andrew Hunt");
        addBook("Introduction to Algorithms", "Thomas Cormen");
        addBook("Design Patterns (GoF)", "Erich Gamma");
        addBook("Refactoring", "Martin Fowler");
        addBook("Cracking the Coding Interview", "Gayle Laakmann McDowell");
        
        // Classic Ethiopian Literature & Non-fiction
        addBook("Fiker Eske Mekabir (ፍቅር እስከ መቃብር)", "Haddis Alemayehu");
        addBook("Oromay (ኦሮማይ)", "Bealu Girma");
        addBook("The Shadow King", "Maaza Mengiste");
        addBook("Cutting for Stone", "Abraham Verghese");
        addBook("Gadaa: An African Democratic System", "Asmarom Legesse");
        addBook("Notes from the Hyena's Belly", "Nega Mezlekia");
        addBook("Sememen (ሰመመን)", "Sisay Begashaw");
        addBook("Letum Aynegam (ሌቱም አይነጋም)", "Bealu Girma");
    }

    public static BookCatalog getInstance() {
        if (instance == null) {
            instance = new BookCatalog();
        }
        return instance;
    }

    public void addBook(String title, String author) {
        String id = "B" + nextId++;
        books.add(new Book(id, title, author));
    }

    public List<Book> getAllBooks() {
        return books;
    }

    public boolean borrowBook(String id) {
        for (Book b : books) {
            if (b.getId().equals(id) && b.isAvailable()) {
                b.setAvailable(false);
                return true;
            }
        }
        return false;
    }

    public boolean returnBook(String id) {
        for (Book b : books) {
            if (b.getId().equals(id) && !b.isAvailable()) {
                b.setAvailable(true);
                return true;
            }
        }
        return false;
    }
}
