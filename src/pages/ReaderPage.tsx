import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  fetchBookById,
  incrementBookDownload,
  userHasBookAccess,
} from "../services/bookService";
import type { BookRow } from "../services/bookService";
import { getBookFileUrl } from "../services/storageService";
import { useAuth } from "../context/AuthContext";

export default function ReaderPage() {
  const { bookId } = useParams();
  const { user, loading: authLoading } = useAuth();

  const [book, setBook] = useState<BookRow | null>(null);
  const [readerUrl, setReaderUrl] = useState("");
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadReader() {
      if (!bookId || authLoading) return;

      setLoading(true);
      setErrorMessage("");
      setReaderUrl("");

      try {
        const bookData = await fetchBookById(bookId);

        if (!bookData) {
          setBook(null);
          return;
        }

        setBook(bookData);

        let accessAllowed = false;

        if (bookData.is_free) {
          accessAllowed = true;
        } else {
          accessAllowed = await userHasBookAccess(bookId);
        }

        setHasAccess(accessAllowed);

        if (accessAllowed && bookData.file_url) {
          const fileUrl = await getBookFileUrl(bookData.file_url);
          setReaderUrl(fileUrl);
        }
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load reader."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadReader();
  }, [bookId, user, authLoading]);

  async function handleDownload() {
    if (!book) return;

    setErrorMessage("");

    if (!user) {
      setErrorMessage("Please login to download books.");
      return;
    }

    if (!book.is_free && !hasAccess) {
      setErrorMessage("This book needs approved access before download.");
      return;
    }

    if (!book.file_url) {
      setErrorMessage("No file URL has been added for this book yet.");
      return;
    }

    setDownloadLoading(true);

    try {
      const fileUrl = await getBookFileUrl(book.file_url);
      await incrementBookDownload(book.id);
      window.open(fileUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to download."
      );
    } finally {
      setDownloadLoading(false);
    }
  }

  if (loading || authLoading) {
    return (
      <main className="px-5 py-16">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
          <p className="font-bold text-[#6f5947]">Loading reader...</p>
        </div>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="px-5 py-16">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
          <h1 className="text-3xl font-black text-[#2a160c]">
            Book not found
          </h1>

          <Link
            to="/my-library"
            className="btn-primary mt-5 inline-flex rounded-full px-5 py-3 font-black"
          >
            Back to My Library
          </Link>
        </div>
      </main>
    );
  }

  if (!book.is_free && !hasAccess) {
    return (
      <main className="px-5 py-16">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
          <h1 className="text-3xl font-black text-[#2a160c]">
            Access not approved yet
          </h1>

          <p className="mt-3 text-[#6f5947]">
            Request access from the book detail page. After admin approval, this
            book will open here.
          </p>

          <Link
            to={`/books/${book.id}`}
            className="btn-primary mt-5 inline-flex rounded-full px-5 py-3 font-black"
          >
            Back to book
          </Link>
        </div>
      </main>
    );
  }

  const canShowFile = Boolean(readerUrl);

  return (
    <main className="px-5 py-8">
      <div className="mx-auto max-w-5xl">
        {errorMessage && (
          <div className="mb-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
            {errorMessage}
          </div>
        )}

        <div className="mb-5 flex flex-col justify-between gap-4 rounded-[2rem] bg-white p-5 shadow-sm md:flex-row md:items-center">
          <Link
            to="/my-library"
            className="inline-flex items-center gap-2 font-black text-[#7b3f1d]"
          >
            <ArrowLeft size={18} />
            My Library
          </Link>

          <button
            onClick={() => {
              void handleDownload();
            }}
            disabled={downloadLoading}
            className="btn-outline inline-flex items-center gap-2 rounded-full px-5 py-3 font-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download size={18} />
            {downloadLoading ? "Preparing..." : "Download"}
          </button>
        </div>

        <article className="overflow-hidden rounded-[2.5rem] bg-white shadow-xl">
          <div className="bg-[#2a160c] p-8 text-white md:p-12">
            <div className="flex items-center gap-3">
              <BookOpen className="text-[#d7ad7d]" />

              <p className="text-sm font-black uppercase tracking-[0.25em] text-[#d7ad7d]">
                Poimen Reader
              </p>
            </div>

            <h1 className="mt-4 text-4xl font-black tracking-tight md:text-6xl">
              {book.title}
            </h1>

            <p className="mt-3 text-lg text-white/70">
              {book.subtitle || "Christian ministry resource"}
            </p>

            <p className="mt-2 text-sm font-bold text-white/60">
              {book.author || "Unknown author"} •{" "}
              {book.publisher || "Unknown publisher"}
            </p>
          </div>

          <div className="px-6 py-10 md:px-16 md:py-14">
            {canShowFile ? (
              <iframe
                src={readerUrl}
                title={book.title}
                className="h-[760px] w-full rounded-[2rem] border border-[#eadfce]"
              />
            ) : (
              <>
                <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
                  Reading Preview
                </p>

                <h2 className="mt-3 text-3xl font-black text-[#2a160c]">
                  {book.title}
                </h2>

                <div className="mt-8 space-y-6 text-xl leading-10 text-[#4c3322]">
                  <p>
                    {book.description ||
                      "No reading file has been uploaded for this book yet."}
                  </p>

                  <p>
                    When you add a PDF or readable file URL in the admin book
                    form, it will appear here in the Poimen reader.
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#eadfce] bg-[#f8f3ea] p-5">
            <button className="btn-outline inline-flex items-center gap-2 rounded-full px-5 py-3 font-black">
              <ChevronLeft size={18} />
              Previous
            </button>

            <span className="rounded-full bg-white px-5 py-3 text-sm font-black text-[#6f5947]">
              Reader
            </span>

            <button className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-3 font-black">
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        </article>
      </div>
    </main>
  );
}