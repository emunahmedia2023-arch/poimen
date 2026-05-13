import { supabase } from "./supabaseClient";

export type RegisterInput = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
};

function withTimeout<T>(promise: Promise<T>, message: string, ms = 15000) {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      window.setTimeout(() => reject(new Error(message)), ms);
    }),
  ]);
}

export async function registerWithEmail(input: RegisterInput) {
  const result = await withTimeout(
    supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          phone: input.phone.trim(),
        },
      },
    }),
    "Registration is taking too long. Check your internet and Supabase settings."
  );

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data;
}

export async function loginWithEmail(email: string, password: string) {
  const result = await withTimeout(
    supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    }),
    "Login is taking too long. Check your internet, Supabase URL, and anon key."
  );

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data.session) {
    throw new Error(
      "Login did not return a session. Your email may need confirmation first."
    );
  }

  return result.data;
}

export async function logoutUser() {
  const result = await withTimeout(
    supabase.auth.signOut(),
    "Logout is taking too long."
  );

  if (result.error) {
    throw new Error(result.error.message);
  }
}