import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerWithEmail } from "../services/authService";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setErrorMessage("");

    try {
      const data = await registerWithEmail({
        fullName,
        email,
        phone,
        password,
      });

      if (data.session) {
        navigate("/my-library");
        return;
      }

      setMessage(
        "Account created. Please check your email to confirm your account, then login."
      );
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="px-5 py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2.5rem] bg-white shadow-xl md:grid-cols-2">
        <div className="bg-[#2a160c] p-8 text-white md:p-12">
          <p className="text-sm font-black uppercase tracking-[0.25em] text-[#d7ad7d]">
            Create account
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
            Join Poimen with full name, email, phone, and password.
          </h1>

          <p className="mt-5 leading-8 text-white/75">
            Email is the main login method. Phone number helps with book
            purchase communication and payment confirmation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-12">
          {message && (
            <div className="mb-5 rounded-2xl bg-green-50 p-4 text-sm font-bold text-green-800">
              {message}
            </div>
          )}

          {errorMessage && (
            <div className="mb-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
              {errorMessage}
            </div>
          )}

          <label className="block">
            <span className="font-bold text-[#2a160c]">Full name</span>
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
              placeholder="Your full name"
            />
          </label>

          <label className="mt-5 block">
            <span className="font-bold text-[#2a160c]">Email</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
              placeholder="you@example.com"
            />
          </label>

          <label className="mt-5 block">
            <span className="font-bold text-[#2a160c]">Phone number</span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
              placeholder="+251..."
            />
          </label>

          <label className="mt-5 block">
            <span className="font-bold text-[#2a160c]">Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              type="password"
              className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
              placeholder="Create password"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-7 w-full rounded-full px-5 py-3.5 font-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>

          <p className="mt-5 text-center text-sm text-[#6f5947]">
            Already have an account?{" "}
            <Link to="/login" className="font-black text-[#7b3f1d]">
              Login
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}