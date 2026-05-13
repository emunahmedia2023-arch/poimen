import { useEffect, useState } from "react";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { verifyChapaPayment } from "../services/paymentService";

export default function PaymentCallbackPage() {
  const [searchParams] = useSearchParams();
  const txRef = searchParams.get("tx_ref");

  const [loading, setLoading] = useState(true);
  const [paid, setPaid] = useState(false);
  const [message, setMessage] = useState("");
  const [bookId, setBookId] = useState("");

  useEffect(() => {
    async function verifyPayment() {
      if (!txRef) {
        setLoading(false);
        setPaid(false);
        setMessage("Missing payment reference.");
        return;
      }

      setLoading(true);

      try {
        const result = await verifyChapaPayment(txRef);
        setPaid(result.paid);
        setMessage(result.message || "Payment checked.");
        setBookId(result.bookId || "");
      } catch (error) {
        setPaid(false);
        setMessage(
          error instanceof Error ? error.message : "Failed to verify payment."
        );
      } finally {
        setLoading(false);
      }
    }

    void verifyPayment();
  }, [txRef]);

  return (
    <main className="px-5 py-16">
      <div className="mx-auto max-w-3xl rounded-[2.5rem] bg-white p-8 text-center shadow-sm">
        {loading ? (
          <>
            <Loader2 className="mx-auto animate-spin text-[#9b6b43]" size={52} />

            <h1 className="mt-5 text-4xl font-black text-[#2a160c]">
              Checking your payment...
            </h1>

            <p className="mt-3 text-[#6f5947]">
              Please wait while Poimen verifies your Chapa transaction.
            </p>
          </>
        ) : paid ? (
          <>
            <CheckCircle className="mx-auto text-green-700" size={56} />

            <h1 className="mt-5 text-4xl font-black text-[#2a160c]">
              Payment successful
            </h1>

            <p className="mt-3 text-[#6f5947]">{message}</p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/my-library"
                className="rounded-full bg-[#3d2415] px-6 py-3 font-black !text-white shadow-lg transition hover:bg-[#5a321d]"
              >
                Open My Library
              </Link>

              {bookId && (
                <Link
                  to={`/read/${bookId}`}
                  className="rounded-full border border-[#eadfce] bg-[#f8f3ea] px-6 py-3 font-black !text-[#2a160c] transition hover:bg-white"
                >
                  Read book
                </Link>
              )}
            </div>
          </>
        ) : (
          <>
            <XCircle className="mx-auto text-red-700" size={56} />

            <h1 className="mt-5 text-4xl font-black text-[#2a160c]">
              Payment not verified
            </h1>

            <p className="mt-3 text-[#6f5947]">{message}</p>

            <Link
              to="/library"
              className="mt-8 inline-flex rounded-full bg-[#3d2415] px-6 py-3 font-black !text-white shadow-lg transition hover:bg-[#5a321d]"
            >
              Back to library
            </Link>
          </>
        )}
      </div>
    </main>
  );
}