import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const CHAPA_SECRET_KEY = process.env.CHAPA_SECRET_KEY;

function requireEnv() {
  const missing = [];

  if (!SUPABASE_URL) missing.push("VITE_SUPABASE_URL");
  if (!SUPABASE_SERVICE_ROLE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!CHAPA_SECRET_KEY) missing.push("CHAPA_SECRET_KEY");

  if (missing.length > 0) {
    throw new Error(`Missing server env: ${missing.join(", ")}`);
  }
}

export default async function handler(req, res) {
  try {
    requireEnv();

    const txRef = req.query.tx_ref || req.query.txRef;

    if (!txRef) {
      return res.status(400).json({ error: "tx_ref is required." });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const chapaResponse = await fetch(
      `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(txRef)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${CHAPA_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const chapaData = await chapaResponse.json();
    const chapaStatus = chapaData?.data?.status;
    const isPaid = chapaResponse.ok && chapaStatus === "success";

    const { data: order, error: orderError } = await admin
      .from("orders")
      .select("*")
      .eq("tx_ref", txRef)
      .maybeSingle();

    if (orderError) {
      throw new Error(orderError.message);
    }

    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (!isPaid) {
      await admin
        .from("orders")
        .update({
          payment_status: "failed",
          verified_at: new Date().toISOString(),
          provider_response: chapaData,
        })
        .eq("id", order.id);

      return res.status(200).json({
        paid: false,
        status: chapaStatus || "failed",
        message: "Payment is not successful yet.",
      });
    }

    await admin
      .from("orders")
      .update({
        status: "approved",
        payment_status: "paid",
        paid_at: new Date().toISOString(),
        verified_at: new Date().toISOString(),
        provider_response: chapaData,
      })
      .eq("id", order.id);

    const { data: existingAccess } = await admin
      .from("book_access")
      .select("id")
      .eq("user_id", order.user_id)
      .eq("book_id", order.book_id)
      .maybeSingle();

    if (!existingAccess) {
      await admin.from("book_access").insert({
        user_id: order.user_id,
        book_id: order.book_id,
        order_id: order.id,
        access_type: "purchase",
      });
    }

    return res.status(200).json({
      paid: true,
      status: "success",
      orderId: order.id,
      bookId: order.book_id,
      message: "Payment verified and book access granted.",
    });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Server error.",
    });
  }
}