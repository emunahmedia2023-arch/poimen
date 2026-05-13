import { useEffect, useState } from "react";
import { BookOpen, Download, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import {
  fetchMyLibraryBooks,
  incrementBookDownload,
} from "../services/bookService";
import type { BookRow } from "../services/bookService";
import { getBookFileUrl } from "../services/storageService";
import { useAuth } from "../context/AuthContext";

const fallbackCover =
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80";

export default function MyLibraryPage() {
  const { user, loading: authLoading } = useAuth();

  const [books, setBooks] = useState<BookRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadMyBooks() {
      if (authLoading) return;

      if (!user) {
        setBooks([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMessage("");

      try {
        const data = await fetchMyLibraryBooks();
        setBooks(data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load library."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadMyBooks();
  }, [user, authLoading]);

  async function handleDownload(book: BookRow) {
    setErrorMessage("");

    if (!book.file_url) {
      setErrorMessage("No file URL has been added for this book yet.");
      return;
    }

    setDownloadingId(book.id);

    try {
      const fileUrl = await getBookFileUrl(book.file_url);
      await incrementBookDownload(book.id);
      window.open(fileUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to download book."
      );
    } finally {
      setDownloadingId("");
    }
  }

  if (!authLoading && !user) {
    return (
      <main className="px-5 py-12">
        <div className="mx-auto max-w-4xl rounded-[2.5rem] bg-white p-8 text-center shadow-sm">
          <h1 className="text-4xl font-black text-[#2a160c]">
            Login to view My Library
          </h1>

          <p className="mt-3 text-[#6f5947]">
            Your approved books will appear here after login.
          </p>

          <Link
            to="/login"
            className="btn-primary mt-6 inline-flex rounded-full px-6 py-3 font-black"
          >
            Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-[2.5rem] bg-[#2a160c] px-6 py-12 text-white md:px-12">
          <p className="text-sm font-black uppercase tracking-[0.25em] text-[#d7ad7d]">
            My Library
          </p>

          <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight md:text-6xl">
            Your approved books and reading access.
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/75">
            Free books and admin-approved paid books appear here.
          </p>
        </section>

        {errorMessage && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
            {errorMessage}
          </div>
        )}

        {loading && (
          <div className="mt-8 rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            Loading your library...
          </div>
        )}

        {!loading && books.length === 0 && (
          <div className="mt-8 rounded-[2rem] bg-white p-8 text-center shadow-sm">
            <h2 className="text-2xl font-black text-[#2a160c]">
              No books in your library yet
            </h2>

            <p className="mt-2 text-[#6f5947]">
              Free books and approved purchased books will appear here.
            </p>

            <Link
              to="/library"
              className="btn-primary mt-5 inline-flex rounded-full px-6 py-3 font-black"
            >
              Browse library
            </Link>
          </div>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {books.map((book) => (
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

                <p className="mt-2 text-sm leading-6 text-[#6f5947]">
                  {book.subtitle || "Christian ministry resource"}
                </p>

                <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold text-[#6f5947]">
                  <span className="flex items-center gap-1">
                    <Heart size={16} /> {book.love_count}
                  </span>

                  <span className="flex items-center gap-1">
                    <Download size={16} /> {book.download_count}
                  </span>
                </div>

                <div className="mt-5 flex gap-3">
                  <Link
                    to={`/read/${book.id}`}
                    className="btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-black"
                  >
                    <BookOpen size={17} />
                    Read
                  </Link>

                  <button
                    onClick={() => {
                      void handleDownload(book);
                    }}
                    disabled={downloadingId === book.id}
                    className="btn-soft inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-black disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Download size={17} />
                    {downloadingId === book.id ? "Preparing..." : "Download"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}