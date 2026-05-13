import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  MessageCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  deleteComment,
  fetchAdminComments,
  setCommentHidden,
} from "../../services/adminService";
import type { AdminCommentRow } from "../../services/adminService";

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<AdminCommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadComments();
  }, []);

  const counts = useMemo(() => {
    return {
      total: comments.length,
      visible: comments.filter((comment) => !comment.is_hidden).length,
      hidden: comments.filter((comment) => comment.is_hidden).length,
    };
  }, [comments]);

  async function loadComments() {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await fetchAdminComments();
      setComments(data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to load comments."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleHidden(comment: AdminCommentRow) {
    setProcessingId(comment.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await setCommentHidden(comment.id, !comment.is_hidden);

      setComments((current) =>
        current.map((item) =>
          item.id === comment.id
            ? { ...item, is_hidden: !item.is_hidden }
            : item
        )
      );

      setSuccessMessage(
        comment.is_hidden ? "Comment restored." : "Comment hidden."
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update comment."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleDelete(commentId: string) {
    const confirmed = window.confirm(
      "Delete this comment permanently?"
    );

    if (!confirmed) return;

    setProcessingId(commentId);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await deleteComment(commentId);
      setComments((current) =>
        current.filter((comment) => comment.id !== commentId)
      );
      setSuccessMessage("Comment deleted.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete comment."
      );
    } finally {
      setProcessingId("");
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 rounded-[2.5rem] bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
            Comments
          </p>

          <h2 className="mt-2 text-4xl font-black text-[#2a160c]">
            Moderate comments
          </h2>

          <p className="mt-2 text-[#6f5947]">
            Hide, restore, or delete comments from books, gallery items, and
            updates.
          </p>
        </div>

        <button
          onClick={loadComments}
          className="btn-outline inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-black"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Total comments" value={counts.total} />
        <StatCard label="Visible" value={counts.visible} />
        <StatCard label="Hidden" value={counts.hidden} />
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
            Loading comments...
          </div>
        )}

        {!loading && comments.length === 0 && (
          <div className="rounded-[2rem] bg-white p-8 text-center shadow-sm">
            <h3 className="text-2xl font-black text-[#2a160c]">
              No comments yet
            </h3>

            <p className="mt-2 text-[#6f5947]">
              User comments will appear here.
            </p>
          </div>
        )}

        {comments.map((comment) => (
          <div
            key={comment.id}
            className={`rounded-[2rem] border p-5 shadow-sm ${
              comment.is_hidden
                ? "border-red-100 bg-red-50"
                : "border-[#eadfce] bg-white"
            }`}
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <div className="flex items-center gap-3">
                  <MessageCircle className="text-[#9b6b43]" />

                  <h3 className="text-xl font-black text-[#2a160c]">
                    {comment.user_name}
                  </h3>
                </div>

                <p className="mt-1 text-sm text-[#6f5947]">
                  {comment.user_email || "No email"}
                </p>

                <p className="mt-3 text-sm font-bold text-[#9b6b43]">
                  {comment.target_type}: {comment.target_title}
                </p>

                <p className="mt-3 max-w-3xl leading-7 text-[#6f5947]">
                  “{comment.body}”
                </p>

                <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
                  <span className="rounded-full bg-[#f8f3ea] px-3 py-1 text-[#6f5947]">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 ${
                      comment.is_hidden
                        ? "bg-red-100 text-red-800"
                        : "bg-green-50 text-green-800"
                    }`}
                  >
                    {comment.is_hidden ? "hidden" : "visible"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleToggleHidden(comment)}
                  disabled={processingId === comment.id}
                  className="btn-outline inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-black disabled:opacity-60"
                >
                  {comment.is_hidden ? (
                    <>
                      <Eye size={16} />
                      Restore
                    </>
                  ) : (
                    <>
                      <EyeOff size={16} />
                      Hide
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleDelete(comment.id)}
                  disabled={processingId === comment.id}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-red-700 px-4 py-2 text-sm font-black text-white disabled:opacity-60"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          </div>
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