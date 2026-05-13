import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Download,
  Heart,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import {
  fetchBookById,
  incrementBookDownload,
  userHasBookAccess,
} from "../services/bookService";
import type { BookRow } from "../services/bookService";
import {
  addComment,
  fetchComments,
  hasLoved,
  toggleLove,
} from "../services/engagementService";
import type { CommentRow } from "../services/engagementService";
import { createOrder } from "../services/orderService";
import type { PaymentProvider } from "../services/orderService";
import { initializeChapaCheckout } from "../services/paymentService";
import { getBookFileUrl } from "../services/storageService";
import { useAuth } from "../context/AuthContext";

const fallbackCover =
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80";

export default function BookDetailPage() {
  const { bookId } = useParams();
  const { user, profile } = useAuth();

  const [book, setBook] = useState<BookRow | null>(null);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [commentText, setCommentText] = useState("");

  const [loved, setLoved] = useState(false);
  const [loveCount, setLoveCount] = useState(0);
  const [hasAccess, setHasAccess] = useState(false);

  const [showOrderForm, setShowOrderForm] = useState(false);
  const [paymentProvider, setPaymentProvider] =
    useState<PaymentProvider>("manual");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function loadBookDetail() {
      if (!bookId) return;

      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      try {
        const bookData = await fetchBookById(bookId);

        if (!bookData) {
          setBook(null);
          return;
        }

        setBook(bookData);
        setLoveCount(bookData.love_count);

        const commentRows = await fetchComments("book", bookId);
        setComments(commentRows);

        const lovedState = await hasLoved("book", bookId);
        setLoved(lovedState);

        if (bookData.is_free) {
          setHasAccess(true);
        } else {
          const access = await userHasBookAccess(bookId);
          setHasAccess(access);
        }
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load book."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadBookDetail();
  }, [bookId, user]);

  async function handleLove() {
    if (!book) return;

    setErrorMessage("");
    setSuccessMessage("");

    try {
      const newLovedState = await toggleLove("book", book.id);
      setLoved(newLovedState);
      setLoveCount((current) =>
        newLovedState ? current + 1 : Math.max(0, current - 1)
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update love."
      );
    }
  }

  async function handleComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!book || !commentText.trim()) return;

    setErrorMessage("");
    setSuccessMessage("");

    try {
      const newComment = await addComment("book", book.id, commentText.trim());
      setComments((current) => [newComment, ...current]);
      setCommentText("");
      setSuccessMessage("Comment posted.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to post comment."
      );
    }
  }

  async function handleDownload() {
    if (!book) return;

    setErrorMessage("");
    setSuccessMessage("");

    if (!user) {
      setErrorMessage("Please login to download books.");
      return;
    }

    if (!book.is_free && !hasAccess) {
      setErrorMessage("This book needs approved access before download.");
      return;
    }

    if (!book.file_url) {
      setErrorMessage("No book file has been added yet.");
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

  async function handleOrderSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!book) return;

    setOrderLoading(true);
    setPaymentLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (paymentProvider === "chapa") {
        const checkout = await initializeChapaCheckout(book.id);
        window.location.href = checkout.checkoutUrl;
        return;
      }

      await createOrder({
        bookId: book.id,
        amount: book.price,
        paymentProvider,
        paymentReference,
        paymentNote,
        proofUrl,
      });

      setPaymentReference("");
      setPaymentNote("");
      setProofUrl("");
      setShowOrderForm(false);

      if (paymentProvider === "telebirr") {
        setSuccessMessage(
          "Telebirr payment reference submitted. Admin will verify and approve access."
        );
      } else {
        setSuccessMessage("Access request submitted. Admin can now approve it.");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to submit payment."
      );
    } finally {
      setOrderLoading(false);
      setPaymentLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="px-5 py-16">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
          <p className="font-bold text-[#6f5947]">Loading book...</p>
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
            to="/library"
            className="btn-primary mt-5 inline-flex rounded-full px-5 py-3 font-black"
          >
            Back to library
          </Link>
        </div>
      </main>
    );
  }

  const canRead = book.is_free || hasAccess;

  return (
    <main className="px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/library"
          className="inline-flex items-center gap-2 font-black text-[#7b3f1d] transition hover:text-[#2a160c]"
        >
          <ArrowLeft size={18} />
          Back to library
        </Link>

        {errorMessage && (
          <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mt-5 rounded-2xl bg-green-50 p-4 text-sm font-bold text-green-800">
            {successMessage}
          </div>
        )}

        <section className="mt-6 grid gap-8 rounded-[2.5rem] bg-white p-6 shadow-sm lg:grid-cols-[420px_1fr] lg:p-8">
          <div>
            <img
              src={book.cover_url || fallbackCover}
              alt={book.title}
              className="h-[560px] w-full rounded-[2rem] object-cover shadow-xl"
            />
          </div>

          <div>
            <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
              {book.category}
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight text-[#2a160c] md:text-6xl">
              {book.title}
            </h1>

            <p className="mt-3 text-xl font-bold text-[#7b6049]">
              {book.subtitle || "Christian ministry resource"}
            </p>

            <p className="mt-6 text-lg leading-8 text-[#6f5947]">
              {book.description || "No description added yet."}
            </p>

            <div className="mt-6 grid gap-3 rounded-[2rem] bg-[#f8f3ea] p-5 md:grid-cols-2">
              <Info label="Author" value={book.author || "Unknown"} />
              <Info label="Publisher" value={book.publisher || "Unknown"} />
              <Info label="ISBN" value={book.isbn || "—"} />
              <Info label="Language" value={book.language || "—"} />
              <Info
                label="Publication year"
                value={book.publication_year || "—"}
              />
              <Info
                label="Price"
                value={book.is_free ? "Free" : `${book.price} ETB`}
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  void handleLove();
                }}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-3 font-black transition hover:-translate-y-0.5 ${
                  loved ? "bg-red-700 !text-white" : "btn-soft"
                }`}
              >
                <Heart size={18} fill={loved ? "currentColor" : "none"} />
                {loveCount} loves
              </button>

              <span className="btn-soft inline-flex items-center gap-2 rounded-full px-5 py-3 font-black">
                <Download size={18} />
                {book.download_count} downloads
              </span>

              <span className="btn-soft inline-flex items-center gap-2 rounded-full px-5 py-3 font-black">
                <MessageCircle size={18} />
                {comments.length} comments
              </span>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {canRead ? (
                <Link
                  to={`/read/${book.id}`}
                  className="btn-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-black"
                >
                  <BookOpen size={18} />
                  Read now
                </Link>
              ) : (
                <button
                  onClick={() => setShowOrderForm((value) => !value)}
                  className="btn-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-black"
                >
                  <ShoppingBag size={18} />
                  Buy / Request access
                </button>
              )}

              <button
                onClick={() => {
                  void handleDownload();
                }}
                disabled={downloadLoading}
                className="btn-outline inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-black disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download size={18} />
                {downloadLoading ? "Preparing..." : "Download"}
              </button>
            </div>
          </div>
        </section>

        {showOrderForm && (
          <form
            onSubmit={handleOrderSubmit}
            className="mt-8 rounded-[2rem] bg-white p-6 shadow-sm"
          >
            <h2 className="text-2xl font-black text-[#2a160c]">
              Request access
            </h2>

            <p className="mt-2 text-[#6f5947]">
              Choose a payment method. Chapa opens online checkout. Telebirr and
              manual payments are verified by admin.
            </p>

            <label className="mt-5 block">
              <span className="font-bold text-[#2a160c]">Payment method</span>

              <select
                value={paymentProvider}
                onChange={(event) =>
                  setPaymentProvider(event.target.value as PaymentProvider)
                }
                className="mt-2 w-full rounded-2xl border border-[#eadfce] bg-white px-4 py-3 font-bold text-[#2a160c] outline-none focus:border-[#9b6b43]"
              >
                <option value="manual">Manual / Bank transfer</option>
                <option value="telebirr">Telebirr manual reference</option>
                <option value="chapa">Pay online with Chapa</option>
              </select>
            </label>

            {paymentProvider === "telebirr" && (
              <div className="mt-5 rounded-2xl bg-[#f8f3ea] p-4 text-sm font-bold text-[#6f5947]">
                Send payment using Telebirr, then enter the transaction number
                below. Admin will verify and approve your access.
              </div>
            )}

            {paymentProvider === "chapa" && (
              <div className="mt-5 rounded-2xl bg-green-50 p-4 text-sm font-bold text-green-800">
                Chapa will open a secure checkout page. After payment, Poimen
                verifies it and unlocks the book automatically.
              </div>
            )}

            {paymentProvider !== "chapa" && (
              <>
                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <Input
                    label="Payment reference"
                    value={paymentReference}
                    onChange={setPaymentReference}
                  />

                  <Input
                    label="Proof URL optional"
                    value={proofUrl}
                    onChange={setProofUrl}
                  />
                </div>

                <label className="mt-5 block">
                  <span className="font-bold text-[#2a160c]">
                    Payment note
                  </span>

                  <textarea
                    value={paymentNote}
                    onChange={(event) => setPaymentNote(event.target.value)}
                    rows={4}
                    className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
                    placeholder="Example: Paid by Telebirr, transaction ID..."
                  />
                </label>
              </>
            )}

            <button
              type="submit"
              disabled={orderLoading || paymentLoading}
              className="btn-primary mt-5 rounded-full px-6 py-3 font-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paymentLoading
                ? "Processing..."
                : paymentProvider === "chapa"
                  ? "Continue to Chapa checkout"
                  : "Submit request"}
            </button>
          </form>
        )}

        <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
          <div className="rounded-[2rem] bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-[#2a160c]">
              Sample preview
            </h2>

            <div className="mt-5 rounded-2xl border border-[#eadfce] bg-[#f8f3ea] p-5">
              <p className="text-sm font-black text-[#9b6b43]">
                Book preview
              </p>

              <p className="mt-2 leading-8 text-[#5d4635]">
                {book.description ||
                  "Preview text will appear here when sample content is added."}
              </p>

              {book.preview_url && (
                <a
                  href={book.preview_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex font-black text-[#7b3f1d]"
                >
                  Open preview file
                </a>
              )}
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-[#2a160c]">Comments</h2>

            <form onSubmit={handleComment} className="mt-5">
              <textarea
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                rows={4}
                placeholder="Write a comment..."
                className="w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
              />

              <button
                type="submit"
                className="btn-primary mt-3 rounded-full px-5 py-3 font-black"
              >
                Post comment
              </button>
            </form>

            <div className="mt-6 grid gap-4">
              {comments.length === 0 && (
                <p className="text-sm font-bold text-[#6f5947]">
                  No comments yet. Be the first to comment.
                </p>
              )}

              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-[#eadfce] bg-[#f8f3ea] p-4"
                >
                  <p className="font-black text-[#2a160c]">
                    {comment.user_id === user?.id
                      ? profile?.full_name || "You"
                      : "Poimen Reader"}
                  </p>

                  <p className="mt-2 leading-7 text-[#6f5947]">
                    {comment.body}
                  </p>

                  <p className="mt-2 text-sm font-bold text-[#9b6b43]">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#9b6b43]">
        {label}
      </p>

      <p className="mt-1 font-black text-[#2a160c]">{value}</p>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="font-bold text-[#2a160c]">{label}</span>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
        placeholder={label}
      />
    </label>
  );
}