import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Edit,
  ImageIcon,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  createHeroSlide,
  deleteHeroSlide,
  fetchAdminHeroSlides,
  updateHeroSlide,
} from "../../services/heroSlideService";
import type {
  HeroSlideInput,
  HeroSlideRow,
  HeroSlideStatus,
} from "../../services/heroSlideService";
import { uploadPublicImage } from "../../services/storageService";

const emptyForm = {
  title: "",
  eyebrow: "Poimen Ministry",
  description: "",
  imageUrl: "",
  buttonLabel: "Explore library",
  buttonLink: "/library",
  displayOrder: "1",
  status: "published",
};

type SlideForm = typeof emptyForm;

function slideToForm(slide: HeroSlideRow): SlideForm {
  return {
    title: slide.title || "",
    eyebrow: slide.eyebrow || "Poimen Ministry",
    description: slide.description || "",
    imageUrl: slide.image_url || "",
    buttonLabel: slide.button_label || "Explore library",
    buttonLink: slide.button_link || "/library",
    displayOrder: String(slide.display_order || 1),
    status: slide.status || "published",
  };
}

export default function AdminSlidesPage() {
  const [slides, setSlides] = useState<HeroSlideRow[]>([]);
  const [form, setForm] = useState<SlideForm>(emptyForm);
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
    async function loadSlides() {
      setLoading(true);
      setErrorMessage("");

      try {
        const data = await fetchAdminHeroSlides();
        setSlides(data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load slides."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadSlides();
  }, []);

  const filteredSlides = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return slides;

    return slides.filter((slide) =>
      [
        slide.title,
        slide.eyebrow,
        slide.description,
        slide.button_label,
        slide.button_link,
        slide.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [slides, search]);

  function updateField(name: keyof SlideForm, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
    setImageFile(null);
    setErrorMessage("");
    setSuccessMessage("");
  }

  function startEdit(slide: HeroSlideRow) {
    setEditingId(slide.id);
    setForm(slideToForm(slide));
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
        finalImageUrl = await uploadPublicImage(imageFile, "hero-slides");
      }

      const input: HeroSlideInput = {
        title: form.title.trim(),
        eyebrow: form.eyebrow.trim() || "Poimen Ministry",
        description: form.description.trim(),
        image_url: finalImageUrl,
        button_label: form.buttonLabel.trim() || "Explore library",
        button_link: form.buttonLink.trim() || "/library",
        display_order: Number(form.displayOrder || 1),
        status: form.status as HeroSlideStatus,
      };

      if (!input.title) throw new Error("Slide title is required.");
      if (!input.description) throw new Error("Slide description is required.");
      if (!input.image_url) throw new Error("Upload image or paste image URL.");

      if (isEditing) {
        const updated = await updateHeroSlide(editingId, input);

        setSlides((current) =>
          current.map((slide) => (slide.id === updated.id ? updated : slide))
        );

        setSuccessMessage("Hero slide updated.");
      } else {
        const created = await createHeroSlide(input);

        setSlides((current) =>
          [...current, created].sort(
            (a, b) => a.display_order - b.display_order
          )
        );

        setSuccessMessage("Hero slide created.");
      }

      resetForm();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to save slide."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(slide: HeroSlideRow) {
    const confirmed = window.confirm(
      `Delete slide "${slide.title}" permanently?`
    );

    if (!confirmed) return;

    setDeletingId(slide.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await deleteHeroSlide(slide.id);

      setSlides((current) => current.filter((item) => item.id !== slide.id));

      if (editingId === slide.id) resetForm();

      setSuccessMessage("Hero slide deleted.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete slide."
      );
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div>
      <div className="rounded-[2.5rem] bg-white p-6 shadow-sm">
        <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
          Hero Slides
        </p>

        <h2 className="mt-2 text-4xl font-black text-[#2a160c]">
          Manage landing page slides
        </h2>

        <p className="mt-2 text-[#6f5947]">
          Add, edit, publish, reorder, and delete homepage hero slider images.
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
              {isEditing ? "Edit hero slide" : "Add hero slide"}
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
            label="Eyebrow"
            value={form.eyebrow}
            onChange={(value) => updateField("eyebrow", value)}
          />

          <Input
            label="Display order"
            type="number"
            value={form.displayOrder}
            onChange={(value) => updateField("displayOrder", value)}
          />

          <Input
            label="Title"
            value={form.title}
            onChange={(value) => updateField("title", value)}
          />

          <Input
            label="Button label"
            value={form.buttonLabel}
            onChange={(value) => updateField("buttonLabel", value)}
          />

          <Input
            label="Button link"
            value={form.buttonLink}
            onChange={(value) => updateField("buttonLink", value)}
          />

          <FileInput
            label="Upload slide image"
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
          <span className="font-bold text-[#2a160c]">Description</span>
          <textarea
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            rows={4}
            className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
            placeholder="Write slide description..."
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 font-black disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={18} />
          {saving ? "Saving..." : isEditing ? "Update slide" : "Save slide"}
        </button>
      </form>

      <div className="mt-6 rounded-3xl border border-[#eadfce] bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Search className="text-[#9b6b43]" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search slides..."
            className="w-full bg-transparent outline-none"
          />
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {loading && (
          <div className="rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            Loading slides...
          </div>
        )}

        {!loading && filteredSlides.length === 0 && (
          <div className="rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            No slides found.
          </div>
        )}

        {filteredSlides.map((slide) => (
          <article
            key={slide.id}
            className="overflow-hidden rounded-[2rem] border border-[#eadfce] bg-white shadow-sm"
          >
            <img
              src={slide.image_url}
              alt={slide.title}
              className="h-56 w-full object-cover"
            />

            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#f8f3ea] px-3 py-1 text-xs font-black text-[#6f5947]">
                  #{slide.display_order}
                </span>

                <span className="rounded-full bg-[#f8f3ea] px-3 py-1 text-xs font-black text-[#6f5947]">
                  {slide.status}
                </span>
              </div>

              <p className="mt-4 text-sm font-black text-[#9b6b43]">
                {slide.eyebrow}
              </p>

              <h3 className="mt-2 text-xl font-black text-[#2a160c]">
                {slide.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#6f5947]">
                {slide.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={() => startEdit(slide)}
                  className="btn-outline inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-black"
                >
                  <Edit size={16} />
                  Edit
                </button>

                <button
                  onClick={() => {
                    void handleDelete(slide);
                  }}
                  disabled={deletingId === slide.id}
                  className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 text-sm font-black text-white disabled:opacity-60"
                >
                  <Trash2 size={16} />
                  {deletingId === slide.id ? "Deleting..." : "Delete"}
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