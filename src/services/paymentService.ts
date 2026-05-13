import { supabase } from "./supabaseClient";

export type ChapaInitializeResult = {
  orderId: string;
  txRef: string;
  checkoutUrl: string;
};

export type ChapaVerifyResult = {
  paid: boolean;
  status: string;
  orderId?: string;
  bookId?: string;
  message?: string;
};

export async function initializeChapaCheckout(bookId: string) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (!token) {
    throw new Error("Please login before paying.");
  }

  const response = await fetch("/api/chapa/initialize", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookId }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed to start Chapa payment.");
  }

  return result as ChapaInitializeResult;
}

export async function verifyChapaPayment(txRef: string) {
  const response = await fetch(
    `/api/chapa/verify?tx_ref=${encodeURIComponent(txRef)}`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed to verify payment.");
  }

  return result as ChapaVerifyResult;
}