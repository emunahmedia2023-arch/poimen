import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle,
  Clock,
  CreditCard,
  ExternalLink,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  approveOrder,
  fetchAdminOrders,
  rejectOrder,
} from "../../services/orderService";
import type {
  OrderRow,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
} from "../../services/orderService";
import { verifyChapaPayment } from "../../services/paymentService";

type ProviderFilter = "all" | PaymentProvider;
type StatusFilter = "all" | OrderStatus;
type PaymentStatusFilter = "all" | PaymentStatus;

function providerClass(provider: PaymentProvider) {
  if (provider === "chapa") return "bg-green-50 text-green-800";
  if (provider === "telebirr") return "bg-sky-50 text-sky-800";
  return "bg-[#f8f3ea] text-[#6f5947]";
}

function orderStatusClass(status: OrderStatus) {
  if (status === "approved") return "bg-green-50 text-green-800";
  if (status === "rejected") return "bg-red-50 text-red-800";
  return "bg-yellow-50 text-yellow-800";
}

function paymentStatusClass(status: PaymentStatus) {
  if (status === "paid") return "bg-green-50 text-green-800";
  if (status === "failed" || status === "cancelled")
    return "bg-red-50 text-red-800";
  return "bg-yellow-50 text-yellow-800";
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState<ProviderFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [paymentStatusFilter, setPaymentStatusFilter] =
    useState<PaymentStatusFilter>("all");

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await fetchAdminOrders();
      setOrders(data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const counts = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      approved: orders.filter((order) => order.status === "approved").length,
      rejected: orders.filter((order) => order.status === "rejected").length,
      paid: orders.filter((order) => order.payment_status === "paid").length,
      chapa: orders.filter((order) => order.payment_provider === "chapa")
        .length,
      telebirr: orders.filter((order) => order.payment_provider === "telebirr")
        .length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return orders.filter((order) => {
      const matchesProvider =
        providerFilter === "all" ||
        order.payment_provider === providerFilter;

      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      const matchesPaymentStatus =
        paymentStatusFilter === "all" ||
        order.payment_status === paymentStatusFilter;

      const matchesSearch =
        !keyword ||
        [
          order.user_name,
          order.user_email,
          order.user_phone,
          order.book_title,
          order.payment_reference,
          order.payment_note,
          order.payment_provider,
          order.payment_status,
          order.status,
          order.tx_ref,
        ]
          .join(" ")
          .toLowerCase()
          .includes(keyword);

      return (
        matchesProvider &&
        matchesStatus &&
        matchesPaymentStatus &&
        matchesSearch
      );
    });
  }, [orders, search, providerFilter, statusFilter, paymentStatusFilter]);

  async function handleApprove(order: OrderRow) {
    setProcessingId(order.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await approveOrder(order.id);

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id
            ? {
                ...item,
                status: "approved",
                payment_status:
                  item.payment_provider === "chapa"
                    ? item.payment_status
                    : "paid",
                paid_at: item.paid_at || new Date().toISOString(),
                verified_at: item.verified_at || new Date().toISOString(),
              }
            : item
        )
      );

      setSuccessMessage("Order approved and book access granted.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to approve order."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleReject(order: OrderRow) {
    const confirmed = window.confirm(
      `Reject order for "${order.book_title || "this book"}"?`
    );

    if (!confirmed) return;

    setProcessingId(order.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await rejectOrder(order.id);

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id ? { ...item, status: "rejected" } : item
        )
      );

      setSuccessMessage("Order rejected.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to reject order."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleVerifyChapa(order: OrderRow) {
    if (!order.tx_ref) {
      setErrorMessage("This Chapa order has no transaction reference.");
      return;
    }

    setProcessingId(order.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const result = await verifyChapaPayment(order.tx_ref);

      if (!result.paid) {
        setErrorMessage(result.message || "Payment is not successful yet.");
        return;
      }

      await loadOrders();
      setSuccessMessage("Chapa payment verified and access granted.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to verify payment."
      );
    } finally {
      setProcessingId("");
    }
  }

  function clearFilters() {
    setSearch("");
    setProviderFilter("all");
    setStatusFilter("all");
    setPaymentStatusFilter("all");
  }

  return (
    <div>
      <div className="rounded-[2.5rem] bg-white p-6 shadow-sm">
        <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
          Orders
        </p>

        <h2 className="mt-2 text-4xl font-black text-[#2a160c]">
          Manage book access orders
        </h2>

        <p className="mt-2 text-[#6f5947]">
          Review manual payments, Telebirr references, and Chapa checkout
          payments.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-7">
        <StatCard label="Total" value={counts.total} />
        <StatCard label="Pending" value={counts.pending} />
        <StatCard label="Approved" value={counts.approved} />
        <StatCard label="Rejected" value={counts.rejected} />
        <StatCard label="Paid" value={counts.paid} />
        <StatCard label="Chapa" value={counts.chapa} />
        <StatCard label="Telebirr" value={counts.telebirr} />
      </div>

      <div className="mt-6 rounded-[2rem] border border-[#eadfce] bg-white p-5 shadow-sm">
        <div className="grid gap-4 xl:grid-cols-[1fr_170px_170px_170px_auto_auto] xl:items-end">
          <label className="block">
            <span className="font-bold text-[#2a160c]">Search orders</span>

            <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[#eadfce] px-4 py-3">
              <Search size={18} className="text-[#9b6b43]" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search user, book, reference, provider..."
                className="w-full bg-transparent outline-none"
              />
            </div>
          </label>

          <Select
            label="Provider"
            value={providerFilter}
            onChange={(value) => setProviderFilter(value as ProviderFilter)}
            options={[
              ["all", "All"],
              ["manual", "Manual"],
              ["telebirr", "Telebirr"],
              ["chapa", "Chapa"],
            ]}
          />

          <Select
            label="Order"
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as StatusFilter)}
            options={[
              ["all", "All"],
              ["pending", "Pending"],
              ["approved", "Approved"],
              ["rejected", "Rejected"],
            ]}
          />

          <Select
            label="Payment"
            value={paymentStatusFilter}
            onChange={(value) =>
              setPaymentStatusFilter(value as PaymentStatusFilter)
            }
            options={[
              ["all", "All"],
              ["pending", "Pending"],
              ["paid", "Paid"],
              ["failed", "Failed"],
              ["cancelled", "Cancelled"],
            ]}
          />

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-full border border-[#eadfce] bg-[#f8f3ea] px-5 py-3 font-black text-[#2a160c] transition hover:bg-white"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={() => {
              void loadOrders();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3d2415] px-5 py-3 font-black !text-white shadow-lg transition hover:bg-[#5a321d]"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        <p className="mt-4 text-sm font-bold text-[#6f5947]">
          Showing {filteredOrders.length} of {orders.length} orders
        </p>
      </div>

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

      <div className="mt-6 grid gap-4">
        {loading && (
          <div className="rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            Loading orders...
          </div>
        )}

        {!loading && filteredOrders.length === 0 && (
          <div className="rounded-[2rem] bg-white p-8 text-center shadow-sm">
            <h3 className="text-2xl font-black text-[#2a160c]">
              No matching orders
            </h3>

            <p className="mt-2 text-[#6f5947]">
              Try changing the search text or filters.
            </p>
          </div>
        )}

        {filteredOrders.map((order) => (
          <article
            key={order.id}
            className="rounded-[2rem] border border-[#eadfce] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${providerClass(
                      order.payment_provider
                    )}`}
                  >
                    {order.payment_provider}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${orderStatusClass(
                      order.status
                    )}`}
                  >
                    order: {order.status}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${paymentStatusClass(
                      order.payment_status
                    )}`}
                  >
                    payment: {order.payment_status}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-black text-[#2a160c]">
                  {order.book_title || "Unknown book"}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#6f5947]">
                  <strong>User:</strong> {order.user_name || "Unknown user"} •{" "}
                  {order.user_email || "No email"} •{" "}
                  {order.user_phone || "No phone"}
                </p>

                <p className="mt-1 text-sm leading-6 text-[#6f5947]">
                  <strong>Amount:</strong> {order.amount} ETB
                </p>

                {order.payment_reference && (
                  <p className="mt-1 text-sm leading-6 text-[#6f5947]">
                    <strong>Reference:</strong> {order.payment_reference}
                  </p>
                )}

                {order.tx_ref && (
                  <p className="mt-1 break-all text-sm leading-6 text-[#6f5947]">
                    <strong>Tx Ref:</strong> {order.tx_ref}
                  </p>
                )}

                {order.payment_note && (
                  <p className="mt-3 rounded-2xl bg-[#f8f3ea] p-3 text-sm leading-6 text-[#6f5947]">
                    {order.payment_note}
                  </p>
                )}

                <p className="mt-3 text-xs font-bold text-[#9b6b43]">
                  Created {new Date(order.created_at).toLocaleString()}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 xl:justify-end">
                {order.checkout_url && (
                  <a
                    href={order.checkout_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#eadfce] bg-[#f8f3ea] px-4 py-2 text-sm font-black !text-[#2a160c] transition hover:bg-white"
                  >
                    <ExternalLink size={16} />
                    Checkout
                  </a>
                )}

                {order.payment_provider === "chapa" && order.tx_ref && (
                  <button
                    type="button"
                    onClick={() => {
                      void handleVerifyChapa(order);
                    }}
                    disabled={processingId === order.id}
                    className="inline-flex items-center gap-2 rounded-full bg-green-700 px-4 py-2 text-sm font-black !text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <CreditCard size={16} />
                    Verify Chapa
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    void handleApprove(order);
                  }}
                  disabled={
                    processingId === order.id || order.status === "approved"
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#3d2415] px-4 py-2 text-sm font-black !text-white transition hover:bg-[#5a321d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <CheckCircle size={16} />
                  Approve
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void handleReject(order);
                  }}
                  disabled={
                    processingId === order.id || order.status === "rejected"
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 text-sm font-black !text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <XCircle size={16} />
                  Reject
                </button>

                {processingId === order.id && (
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[#6f5947]">
                    <Clock size={16} />
                    Processing...
                  </span>
                )}

                {order.status === "approved" && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-black text-green-800">
                    <ShieldCheck size={16} />
                    Access granted
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[2rem] border border-[#eadfce] bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-[#6f5947]">{label}</p>
      <p className="mt-1 text-4xl font-black text-[#2a160c]">{value}</p>
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="font-bold text-[#2a160c]">{label}</span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-[#eadfce] bg-white px-4 py-3 font-bold text-[#2a160c] outline-none"
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}