import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";
import {
  banUser,
  fetchAdminUsers,
  restoreUser,
  softDeleteUser,
  unbanUser,
  updateUserRole,
} from "../../services/adminService";
import type { AdminProfileRow } from "../../services/adminService";

type RoleFilter = "all" | "admin" | "user";
type StatusFilter = "all" | "active" | "banned" | "deleted";

function getStatus(user: AdminProfileRow) {
  return user.account_status || "active";
}

function statusClass(status: AdminProfileRow["account_status"]) {
  if (status === "banned") return "bg-red-50 text-red-800";
  if (status === "deleted") return "bg-zinc-100 text-zinc-700";
  return "bg-green-50 text-green-800";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminProfileRow[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await fetchAdminUsers();
      setUsers(data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const counts = useMemo(() => {
    return {
      total: users.length,
      active: users.filter((user) => getStatus(user) === "active").length,
      banned: users.filter((user) => getStatus(user) === "banned").length,
      deleted: users.filter((user) => getStatus(user) === "deleted").length,
      admins: users.filter((user) => user.role === "admin").length,
      readers: users.filter((user) => user.role === "user").length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return users.filter((user) => {
      const status = getStatus(user);

      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesStatus = statusFilter === "all" || status === statusFilter;

      const matchesSearch =
        !keyword ||
        [
          user.full_name,
          user.email,
          user.phone,
          user.role,
          status,
          user.banned_reason,
        ]
          .join(" ")
          .toLowerCase()
          .includes(keyword);

      return matchesRole && matchesStatus && matchesSearch;
    });
  }, [users, search, roleFilter, statusFilter]);

  async function handleRoleChange(userId: string, role: "user" | "admin") {
    setProcessingId(userId);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await updateUserRole(userId, role);

      setUsers((current) =>
        current.map((user) => (user.id === userId ? { ...user, role } : user))
      );

      setSuccessMessage("User role updated.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update role."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleBan(user: AdminProfileRow) {
    const reason = window.prompt(
      `Why are you banning ${user.full_name || "this user"}?`,
      "Banned by admin"
    );

    if (reason === null) return;

    setProcessingId(user.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await banUser(user.id, reason);

      setUsers((current) =>
        current.map((item) =>
          item.id === user.id
            ? {
                ...item,
                account_status: "banned",
                banned_reason: reason,
                banned_at: new Date().toISOString(),
              }
            : item
        )
      );

      setSuccessMessage("User banned.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to ban user."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleUnban(user: AdminProfileRow) {
    setProcessingId(user.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await unbanUser(user.id);

      setUsers((current) =>
        current.map((item) =>
          item.id === user.id
            ? {
                ...item,
                account_status: "active",
                banned_reason: null,
                banned_at: null,
              }
            : item
        )
      );

      setSuccessMessage("User restored from ban.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to unban user."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleSoftDelete(user: AdminProfileRow) {
    const confirmed = window.confirm(
      `Soft delete ${user.full_name || "this user"}? They will be marked as deleted but not removed from Supabase Auth.`
    );

    if (!confirmed) return;

    setProcessingId(user.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await softDeleteUser(user.id);

      setUsers((current) =>
        current.map((item) =>
          item.id === user.id
            ? {
                ...item,
                account_status: "deleted",
                deleted_at: new Date().toISOString(),
              }
            : item
        )
      );

      setSuccessMessage("User soft deleted.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete user."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleRestore(user: AdminProfileRow) {
    setProcessingId(user.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await restoreUser(user.id);

      setUsers((current) =>
        current.map((item) =>
          item.id === user.id
            ? {
                ...item,
                account_status: "active",
                deleted_at: null,
              }
            : item
        )
      );

      setSuccessMessage("User restored.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to restore user."
      );
    } finally {
      setProcessingId("");
    }
  }

  function clearFilters() {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
  }

  return (
    <div>
      <div className="rounded-[2.5rem] bg-white p-6 shadow-sm">
        <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
          Users
        </p>

        <h2 className="mt-2 text-4xl font-black text-[#2a160c]">
          Manage users and roles
        </h2>

        <p className="mt-2 text-[#6f5947]">
          Search users by name, email, phone, role, or status. Filter by admin,
          reader, active, banned, or deleted.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-6">
        <StatCard label="Total" value={counts.total} />
        <StatCard label="Active" value={counts.active} />
        <StatCard label="Banned" value={counts.banned} />
        <StatCard label="Deleted" value={counts.deleted} />
        <StatCard label="Admins" value={counts.admins} />
        <StatCard label="Readers" value={counts.readers} />
      </div>

      <div className="mt-6 rounded-[2rem] border border-[#eadfce] bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[1fr_180px_180px_auto] lg:items-end">
          <label className="block">
            <span className="font-bold text-[#2a160c]">Search users</span>

            <div className="mt-2 flex items-center gap-3 rounded-2xl border border-[#eadfce] px-4 py-3">
              <Search size={18} className="text-[#9b6b43]" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, phone, role, status..."
                className="w-full bg-transparent outline-none"
              />
            </div>
          </label>

          <label className="block">
            <span className="font-bold text-[#2a160c]">Role</span>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value as RoleFilter)}
              className="mt-2 w-full rounded-2xl border border-[#eadfce] bg-white px-4 py-3 font-bold text-[#2a160c] outline-none"
            >
              <option value="all">All roles</option>
              <option value="admin">Admins</option>
              <option value="user">Readers</option>
            </select>
          </label>

          <label className="block">
            <span className="font-bold text-[#2a160c]">Status</span>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="mt-2 w-full rounded-2xl border border-[#eadfce] bg-white px-4 py-3 font-bold text-[#2a160c] outline-none"
            >
              <option value="all">All status</option>
              <option value="active">Active</option>
              <option value="banned">Banned</option>
              <option value="deleted">Deleted</option>
            </select>
          </label>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-full border border-[#eadfce] bg-[#f8f3ea] px-5 py-3 font-black text-[#2a160c] transition hover:bg-white focus:outline-none focus:ring-4 focus:ring-[#3d2415]/10"
          >
            Clear
          </button>
        </div>

        <p className="mt-4 text-sm font-bold text-[#6f5947]">
          Showing {filteredUsers.length} of {users.length} users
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
            Loading users...
          </div>
        )}

        {!loading && filteredUsers.length === 0 && (
          <div className="rounded-[2rem] bg-white p-8 text-center shadow-sm">
            <h3 className="text-2xl font-black text-[#2a160c]">
              No matching users
            </h3>

            <p className="mt-2 text-[#6f5947]">
              Try changing the search text or filters.
            </p>
          </div>
        )}

        {filteredUsers.map((user) => {
          const status = getStatus(user);

          return (
            <div
              key={user.id}
              className="rounded-[2rem] border border-[#eadfce] bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f8f3ea] text-[#9b6b43]">
                    <Users />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-black text-[#2a160c]">
                        {user.full_name || "Unnamed user"}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${statusClass(
                          status
                        )}`}
                      >
                        {status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-[#6f5947]">
                      {user.email || "No email"}
                    </p>

                    <p className="text-sm text-[#6f5947]">
                      {user.phone || "No phone"}
                    </p>

                    {user.banned_reason && (
                      <p className="mt-2 rounded-2xl bg-red-50 px-3 py-2 text-sm font-bold text-red-800">
                        Reason: {user.banned_reason}
                      </p>
                    )}

                    <p className="mt-2 text-xs font-bold text-[#9b6b43]">
                      Joined {new Date(user.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#3d2415] px-4 py-2 text-sm font-black text-white">
                    <ShieldCheck size={16} />
                    {user.role}
                  </span>

                  <select
                    value={user.role}
                    disabled={processingId === user.id || status === "deleted"}
                    onChange={(event) => {
                      void handleRoleChange(
                        user.id,
                        event.target.value as "user" | "admin"
                      );
                    }}
                    className="rounded-full border border-[#eadfce] bg-white px-4 py-2 text-sm font-black text-[#2a160c] outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>

                  {status === "banned" ? (
                    <button
                      onClick={() => {
                        void handleUnban(user);
                      }}
                      disabled={processingId === user.id}
                      className="inline-flex items-center gap-2 rounded-full bg-green-700 px-4 py-2 text-sm font-black text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RotateCcw size={16} />
                      Unban
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        void handleBan(user);
                      }}
                      disabled={processingId === user.id || status === "deleted"}
                      className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 text-sm font-black text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Ban size={16} />
                      Ban
                    </button>
                  )}

                  {status === "deleted" ? (
                    <button
                      onClick={() => {
                        void handleRestore(user);
                      }}
                      disabled={processingId === user.id}
                      className="inline-flex items-center gap-2 rounded-full border border-[#eadfce] bg-[#f8f3ea] px-4 py-2 text-sm font-black text-[#2a160c] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RotateCcw size={16} />
                      Restore
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        void handleSoftDelete(user);
                      }}
                      disabled={processingId === user.id}
                      className="inline-flex items-center gap-2 rounded-full bg-zinc-800 px-4 py-2 text-sm font-black text-white transition hover:bg-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  )}

                  {processingId === user.id && (
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#6f5947]">
                      <UserCog size={16} />
                      Updating...
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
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