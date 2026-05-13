import {
  BookOpen,
  Images,
  ImageIcon,
  LayoutDashboard,
  MessageCircle,
  Newspaper,
  ShoppingBag,
  Users,
} from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const adminLinks = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "Books", to: "/admin/books", icon: BookOpen },
  { label: "Orders", to: "/admin/orders", icon: ShoppingBag },
  { label: "Slides", to: "/admin/slides", icon: Images },
  { label: "Gallery", to: "/admin/gallery", icon: ImageIcon },
  { label: "Updates", to: "/admin/updates", icon: Newspaper },
  { label: "Users", to: "/admin/users", icon: Users },
  { label: "Comments", to: "/admin/comments", icon: MessageCircle },
];

export default function AdminLayout() {
  const { user, profile, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <main className="px-5 py-12">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
          <p className="font-bold text-[#6f5947]">Checking admin access...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="px-5 py-12">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
          <h1 className="text-4xl font-black text-[#2a160c]">
            Login required
          </h1>

          <p className="mt-3 text-[#6f5947]">
            Please login as admin to open the Poimen dashboard.
          </p>

          <Link to="/login" className="btn-primary mt-6">
            Login
          </Link>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="px-5 py-12">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
          <p className="font-bold text-[#6f5947]">
            Loading your profile permissions...
          </p>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="px-5 py-12">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-white p-8 text-center shadow-sm">
          <h1 className="text-4xl font-black text-[#2a160c]">
            Admin access required
          </h1>

          <p className="mt-3 text-[#6f5947]">
            You are logged in, but this account is not marked as admin.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="px-5 py-6 md:py-8">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-[2rem] bg-[#2a160c] p-5 text-white shadow-xl lg:hidden">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#d7ad7d]">
            Admin
          </p>

          <h1 className="mt-2 text-2xl font-black">Poimen Control</h1>

          <p className="mt-2 text-sm leading-6 text-white/70">
            Manage books, orders, slides, gallery, updates, users, and comments.
          </p>
        </section>

        <div className="sticky top-[88px] z-30 mt-4 rounded-[1.5rem] border border-[#eadfce] bg-white/95 p-3 shadow-sm backdrop-blur-xl lg:hidden">
          <nav className="scroll-soft flex gap-2 overflow-x-auto pb-1">
            {adminLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/admin"}
                className={({ isActive }) =>
                  [
                    "flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-black transition-all duration-200",
                    "outline-none focus-visible:ring-4 focus-visible:ring-[#3d2415]/20",
                    isActive
                      ? "bg-[#3d2415] !text-white shadow-md"
                      : "bg-[#f8f3ea] !text-[#2a160c] hover:bg-[#efe3d2] hover:!text-[#7b3f1d]",
                  ].join(" ")
                }
              >
                <item.icon size={17} className="shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-6 grid gap-6 lg:mt-0 lg:grid-cols-[280px_1fr]">
          <aside className="hidden h-fit rounded-[2rem] border border-[#eadfce] bg-white p-4 shadow-sm lg:block">
            <div className="rounded-[1.5rem] bg-[#2a160c] p-5 text-white">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-[#d7ad7d]">
                Admin
              </p>

              <h1 className="mt-2 text-2xl font-black">Poimen Control</h1>

              <p className="mt-2 text-sm leading-6 text-white/70">
                Manage books, orders, slides, gallery, updates, users, and
                comments.
              </p>
            </div>

            <nav className="mt-4 grid gap-2">
              {adminLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/admin"}
                  className={({ isActive }) =>
                    [
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black transition-all duration-200",
                      "outline-none focus-visible:ring-4 focus-visible:ring-[#3d2415]/20",
                      isActive
                        ? "bg-[#3d2415] !text-white shadow-lg shadow-[#3d2415]/20"
                        : "!text-[#2a160c] hover:-translate-y-0.5 hover:bg-[#efe3d2] hover:!text-[#7b3f1d]",
                    ].join(" ")
                  }
                >
                  <item.icon size={18} className="shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </aside>

          <section className="min-w-0">
            <Outlet />
          </section>
        </div>
      </div>
    </main>
  );
}