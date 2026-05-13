import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Edit,
  Heart,
  ImageIcon,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  createGalleryItem,
  deleteGalleryItem,
  fetchAdminGalleryItems,
  updateGalleryItem,
} from "../../services/contentService";
import type {
  GalleryInput,
  GalleryRow,
  GalleryStatus,
} from "../../services/contentService";
import { uploadPublicImage } from "../../services/storageService";

const emptyForm = {
  title: "",
  category: "",
  eventDate: "",
  imageUrl: "",
  description: "",
  status: "published",
};

type GalleryForm = typeof emptyForm;

function galleryToForm(item: GalleryRow): GalleryForm {
  return {
    title: item.title || "",
    category: item.category || "",
    eventDate: item.event_date || "",
    imageUrl: item.image_url || "",
    description: item.description || "",
    status: item.status || "published",
  };
}

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryRow[]>([]);
  const [form, setForm] = useState<GalleryForm>(emptyForm);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isEditing = Boolean(editingId);

  useEffect(() => {
    async function loadGallery() {
      setLoading(true);
      setErrorMessage("");

      try {
        const data = await fetchAdminGalleryItems();
        setItems(data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load gallery."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadGallery();
  }, []);

  const filteredItems = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return items;

    return items.filter((item) =>
      [item.title, item.category, item.description, item.status]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [items, search]);

  function updateField(name: keyof GalleryForm, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
    setImageFile(null);
    setErrorMessage("");
    setSuccessMessage("");
  }

  function startEdit(item: GalleryRow) {
    setEditingId(item.id);
    setForm(galleryToForm(item));
    setImageFile(null);
    setErrorMessage("");
    setSuccessMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      let finalImageUrl = form.imageUrl.trim();

      if (imageFile) {
        finalImageUrl = await uploadPublicImage(imageFile, "gallery");
      }

      const input: GalleryInput = {
        title: form.title.trim(),
        category: form.category.trim() || "Ministry",
        description: form.description.trim(),
        image_url: finalImageUrl,
        event_date: form.eventDate || null,
        status: form.status as GalleryStatus,
      };

      if (!input.title) throw new Error("Gallery title is required.");
      if (!input.image_url) throw new Error("Upload an image or paste an image URL.");

      if (isEditing) {
        const updated = await updateGalleryItem(editingId, input);

        setItems((current) =>
          current.map((item) => (item.id === updated.id ? updated : item))
        );

        setSuccessMessage("Gallery photo updated successfully.");
      } else {
        const created = await createGalleryItem(input);
        setItems((current) => [created, ...current]);
        setSuccessMessage("Gallery photo saved successfully.");
      }

      resetForm();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to save gallery photo."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: GalleryRow) {
    const confirmed = window.confirm(
      `Delete "${item.title}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(item.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await deleteGalleryItem(item.id);

      setItems((current) => current.filter((row) => row.id !== item.id));

      if (editingId === item.id) resetForm();

      setSuccessMessage("Gallery photo deleted successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete gallery photo."
      );
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div>
      <div className="rounded-[2.5rem] bg-white p-6 shadow-sm">
        <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
          Gallery
        </p>

        <h2 className="mt-2 text-4xl font-black text-[#2a160c]">
          Manage ministry gallery
        </h2>

        <p className="mt-2 text-[#6f5947]">
          Add, edit, publish, upload, or delete ministry gallery photos.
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

      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-[2rem] border border-[#eadfce] bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <ImageIcon className="text-[#9b6b43]" />

            <h3 className="text-2xl font-black text-[#2a160c]">
              {isEditing ? "Edit gallery photo" : "Add gallery photo"}
            </h3>
          </div>

          {isEditing && (
            <button
              type="button"
              onClick={resetForm}
              className="btn-outline inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-black"
            >
              <X size={18} />
              Cancel edit
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Input
            label="Title"
            value={form.title}
            onChange={(value) => updateField("title", value)}
          />

          <Input
            label="Category"
            value={form.category}
            onChange={(value) => updateField("category", value)}
          />

          <Input
            label="Event date"
            type="date"
            value={form.eventDate}
            onChange={(value) => updateField("eventDate", value)}
          />

          <FileInput
            label="Upload image"
            accept="image/*"
            file={imageFile}
            onChange={setImageFile}
          />

          <Input
            label="Or paste image URL"
            value={form.imageUrl}
            onChange={(value) => updateField("imageUrl", value)}
          />

          <label className="block">
            <span className="font-bold text-[#2a160c]">Status</span>
            <select
              value={form.status}
              onChange={(event) => updateField("status", event.target.value)}
              className="mt-2 w-full rounded-2xl border border-[#eadfce] bg-white px-4 py-3 outline-none focus:border-[#9b6b43]"
            >
              <option value="published">published</option>
              <option value="draft">draft</option>
            </select>
          </label>
        </div>

        <label className="mt-5 block">
          <span className="font-bold text-[#2a160c]">Short description</span>
          <textarea
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            rows={4}
            className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
            placeholder="Write a short description..."
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 font-black disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={18} />
          {saving ? "Saving..." : isEditing ? "Update photo" : "Save photo"}
        </button>
      </form>

      <div className="mt-6 rounded-3xl border border-[#eadfce] bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Search className="text-[#9b6b43]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search gallery photos..."
            className="w-full bg-transparent outline-none"
          />
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {loading && (
          <div className="rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            Loading gallery...
          </div>
        )}

        {!loading && filteredItems.length === 0 && (
          <div className="rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            No gallery photos found.
          </div>
        )}

        {filteredItems.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-[2rem] border border-[#eadfce] bg-white shadow-sm"
          >
            <img
              src={item.image_url}
              alt={item.title}
              className="h-64 w-full object-cover"
            />

            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-black text-[#9b6b43]">
                  {item.category}
                </p>

                <span className="rounded-full bg-[#f8f3ea] px-3 py-1 text-xs font-black text-[#6f5947]">
                  {item.status}
                </span>
              </div>

              <h3 className="mt-2 text-xl font-black text-[#2a160c]">
                {item.title}
              </h3>

              {item.description && (
                <p className="mt-2 text-sm leading-6 text-[#6f5947]">
                  {item.description}
                </p>
              )}

              <p className="mt-4 flex items-center gap-1 text-sm font-bold text-[#6f5947]">
                <Heart size={16} />
                {item.love_count} loves
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={() => startEdit(item)}
                  className="btn-outline inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-black"
                >
                  <Edit size={16} />
                  Edit
                </button>

                <button
                  onClick={() => {
                    void handleDelete(item);
                  }}
                  disabled={deletingId === item.id}
                  className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 text-sm font-black text-white disabled:opacity-60"
                >
                  <Trash2 size={16} />
                  {deletingId === item.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="font-bold text-[#2a160c]">{label}</span>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
        placeholder={label}
      />
    </label>
  );
}

function FileInput({
  label,
  accept,
  file,
  onChange,
}: {
  label: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  return (
    <label className="block">
      <span className="font-bold text-[#2a160c]">{label}</span>

      <div className="mt-2 rounded-2xl border border-dashed border-[#d7ad7d] bg-[#f8f3ea] p-4">
        <div className="flex items-center gap-3 text-[#6f5947]">
          <Upload size={18} />
          <span className="text-sm font-bold">
            {file ? file.name : "Choose image"}
          </span>
        </div>

        <input
          type="file"
          accept={accept}
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
          className="mt-3 w-full text-sm"
        />
      </div>
    </label>
  );
}