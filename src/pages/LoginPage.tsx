import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginWithEmail } from "../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setErrorMessage("");

    try {
      await loginWithEmail(email, password);
      navigate("/my-library", { replace: true });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="px-5 py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2.5rem] bg-white shadow-xl md:grid-cols-2">
        <div className="bg-[#2a160c] p-8 text-white md:p-12">
          <p className="text-sm font-black uppercase tracking-[0.25em] text-[#d7ad7d]">
            Welcome back
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
            Login to access your Poimen library.
          </h1>

          <p className="mt-5 leading-8 text-white/75">
            Login is needed when you want to buy, read protected books,
            download, comment, love, or manage your personal library.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-12">
          {errorMessage && (
            <div className="mb-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
              {errorMessage}
            </div>
          )}

          <label className="block">
            <span className="font-bold text-[#2a160c]">Email</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              autoComplete="email"
              className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
              placeholder="you@example.com"
            />
          </label>

          <label className="mt-5 block">
            <span className="font-bold text-[#2a160c]">Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              autoComplete="current-password"
              className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
              placeholder="Your password"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-7 w-full rounded-full px-5 py-3.5 font-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <button
            type="button"
            onClick={() => {
              setLoading(false);
              setErrorMessage("");
            }}
            className="btn-outline mt-3 w-full rounded-full px-5 py-3 font-black"
          >
            Reset login state
          </button>

          <p className="mt-5 text-center text-sm text-[#6f5947]">
            No account yet?{" "}
            <Link to="/register" className="font-black text-[#7b3f1d]">
              Create account
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}