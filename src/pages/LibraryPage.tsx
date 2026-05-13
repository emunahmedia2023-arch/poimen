import { useEffect, useMemo, useState } from "react";
import { Download, Heart, MessageCircle, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchPublishedBooks } from "../services/bookService";
import type { BookRow } from "../services/bookService";

const fallbackCover =
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80";

export default function LibraryPage() {
  const [books, setBooks] = useState<BookRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadBooks() {
      setLoading(true);
      setErrorMessage("");

      try {
        const data = await fetchPublishedBooks();
        setBooks(data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load books."
        );
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return books;

    return books.filter((book) =>
      [
        book.title,
        book.author,
        book.publisher,
        book.isbn,
        book.category,
        book.language,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [books, search]);

  return (
    <main className="px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-[2.5rem] bg-[#2a160c] px-6 py-12 text-white md:px-12">
          <p className="text-sm font-black uppercase tracking-[0.25em] text-[#d7ad7d]">
            Poimen Library
          </p>

          <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight md:text-6xl">
            Browse Christian books and ministry resources.
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/75">
            Visitors can browse freely. Login is only needed for buying,
            commenting, loving, downloading, and reading protected books.
          </p>
        </div>

        <div className="mt-8 flex items-center gap-3 rounded-3xl border border-[#eadfce] bg-white px-5 py-4 shadow-sm">
          <Search className="text-[#9b6b43]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by book title, author, publisher, ISBN, or category..."
            className="w-full bg-transparent outline-none"
          />
        </div>

        {errorMessage && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
            {errorMessage}
          </div>
        )}

        {loading && (
          <div className="mt-8 rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            Loading books...
          </div>
        )}

        {!loading && filteredBooks.length === 0 && (
          <div className="mt-8 rounded-[2rem] bg-white p-8 text-center shadow-sm">
            <h2 className="text-2xl font-black text-[#2a160c]">
              No published books yet
            </h2>
            <p className="mt-2 text-[#6f5947]">
              Add a book from the admin dashboard and set status to published.
            </p>
          </div>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {filteredBooks.map((book) => (
            <article
              key={book.id}
              className="overflow-hidden rounded-[2rem] border border-[#eadfce] bg-white shadow-sm"
            >
              <img
                src={book.cover_url || fallbackCover}
                alt={book.title}
                className="h-72 w-full object-cover"
              />

              <div className="p-5">
                <p className="text-sm font-black text-[#9b6b43]">
                  {book.category}
                </p>

                <h2 className="mt-2 text-xl font-black text-[#2a160c]">
                  {book.title}
                </h2>

                <p className="mt-1 text-sm text-[#6f5947]">
                  Author: {book.author || "Unknown"}
                </p>

                <p className="text-sm text-[#6f5947]">
                  Publisher: {book.publisher || "Unknown"}
                </p>

                <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold text-[#6f5947]">
                  <span className="flex items-center gap-1">
                    <Heart size={16} /> {book.love_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <Download size={16} /> {book.download_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle size={16} /> {book.comment_count}
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="rounded-full bg-[#f8f3ea] px-4 py-2 text-sm font-black text-[#2a160c]">
                    {book.is_free ? "Free" : `${book.price} ETB`}
                  </span>

                  <Link
                    to={`/books/${book.id}`}
                    className="btn-primary rounded-full px-5 py-2.5 text-sm font-black"
                  >
                    View details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}