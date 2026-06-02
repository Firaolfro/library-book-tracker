// BookFactory.java - Factory Method Pattern
// Creates Book objects without exposing the constructor

public class BookFactory {

    public static Book createBook(String title, String author) {
        if (title == null || title.isEmpty()) {
            throw new IllegalArgumentException("Title cannot be empty");
        }
        if (author == null || author.isEmpty()) {
            author = "Unknown Author";
        }
        String id = "B" + System.currentTimeMillis() % 10000;
        return new Book(id, title, author);
    }
}
