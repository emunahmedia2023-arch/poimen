import { BookOpen, LogIn, LogOut } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Library", to: "/library" },
  { label: "Gallery", to: "/gallery" },
  { label: "My Library", to: "/my-library" },
  { label: "Admin", to: "/admin", adminOnly: true },
];

export default function SiteLayout() {
  const navigate = useNavigate();
  const { user, profile, isAdmin, loading } = useAuth();

  const visibleLinks = navLinks.filter((link) => !link.adminOnly || isAdmin);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-[#fbf6ec] text-[#2a160c]">
      <header className="sticky top-0 z-50 border-b border-[#eadfce] bg-[#fbf6ec]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-3 rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-[#3d2415]/20"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#3d2415] text-white shadow-lg transition-all duration-200 group-hover:-translate-y-0.5 group-hover:bg-[#5a321d] md:h-12 md:w-12">
              <BookOpen size={23} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xl font-black leading-5 tracking-tight text-[#2a160c] md:text-2xl">
                Poimen
              </p>

              <p className="mt-1 hidden text-xs font-black uppercase tracking-[0.35em] text-[#9b6b43] sm:block">
                Ministry Library
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 lg:flex">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  [
                    "rounded-full px-5 py-2.5 text-sm font-black transition-all duration-200",
                    "outline-none focus-visible:ring-4 focus-visible:ring-[#3d2415]/20",
                    isActive
                      ? "bg-[#3d2415] !text-white shadow-lg shadow-[#3d2415]/20"
                      : "!text-[#2a160c] hover:-translate-y-0.5 hover:bg-[#efe3d2] hover:!text-[#7b3f1d]",
                  ].join(" ")
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 md:gap-3">
            {!loading && user ? (
              <>
                <span className="hidden max-w-[220px] truncate rounded-full bg-white px-5 py-3 text-sm font-black text-[#2a160c] shadow-sm xl:inline-flex">
                  {profile?.email || user.email}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    void handleLogout();
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#eadfce] bg-white px-4 py-2.5 text-sm font-black text-[#2a160c] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3d2415] hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-[#3d2415]/20 md:px-5 md:py-3"
                >
                  <LogOut size={18} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden rounded-full px-5 py-3 font-black !text-[#2a160c] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#efe3d2] hover:!text-[#7b3f1d] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#3d2415]/20 md:inline-flex"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#3d2415] px-4 py-2.5 text-sm font-black !text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5a321d] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#3d2415]/20 md:px-5 md:py-3 md:text-base"
                >
                  <LogIn size={18} />
                  <span className="hidden sm:inline">Create account</span>
                  <span className="sm:hidden">Join</span>
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="border-t border-[#eadfce] px-5 py-3 lg:hidden">
          <nav className="scroll-soft mx-auto flex max-w-7xl gap-2 overflow-x-auto pb-1">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  [
                    "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-black transition-all duration-200",
                    "outline-none focus-visible:ring-4 focus-visible:ring-[#3d2415]/20",
                    isActive
                      ? "bg-[#3d2415] !text-white shadow-md"
                      : "bg-white !text-[#2a160c] hover:bg-[#efe3d2] hover:!text-[#7b3f1d]",
                  ].join(" ")
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <Outlet />

      <footer className="bg-[#2a160c] px-5 py-10 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div>
            <h2 className="text-2xl font-black">Poimen</h2>

            <p className="mt-3 leading-7 text-white/70">
              A ministry library and book platform for equipping believers,
              churches, families, leaders, and young Christians.
            </p>
          </div>

          <div>
            <h3 className="font-black">Pages</h3>

            <div className="mt-3 grid gap-2 text-white/70">
              <Link className="hover:!text-white" to="/">
                Home
              </Link>

              <Link className="hover:!text-white" to="/library">
                Library
              </Link>

              <Link className="hover:!text-white" to="/gallery">
                Gallery
              </Link>

              <Link className="hover:!text-white" to="/my-library">
                My Library
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-black">Ministry</h3>

            <p className="mt-3 leading-7 text-white/70">
              Books, teaching resources, updates, gallery, comments, love
              reactions, and download tracking.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}