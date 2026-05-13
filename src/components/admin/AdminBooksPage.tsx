import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  BookOpen,
  Download,
  Edit,
  Heart,
  MessageCircle,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  createBook,
  deleteBook,
  fetchAdminBooks,
  updateBook,
} from "../../services/bookService";
import type { BookRow, CreateBookInput } from "../../services/bookService";
import {
  uploadPrivateBookFile,
  uploadPublicImage,
} from "../../services/storageService";

const emptyForm = {
  title: "",
  subtitle: "",
  isbn: "",
  author: "",
  publisher: "",
  category: "",
  language: "English",
  description: "",
  pricingType: "Free",
  price: "",
  coverUrl: "",
  fileUrl: "",
  previewUrl: "",
  publicationYear: "",
  status: "draft",
  featured: false,
};

type BookForm = typeof emptyForm;

function bookToForm(book: BookRow): BookForm {
  return {
    title: book.title || "",
    subtitle: book.subtitle || "",
    isbn: book.isbn || "",
    author: book.author || "",
    publisher: book.publisher || "",
    category: book.category || "",
    language: book.language || "English",
    description: book.description || "",
    pricingType: book.is_free ? "Free" : "Paid",
    price: String(book.price || ""),
    coverUrl: book.cover_url || "",
    fileUrl: book.file_url || "",
    previewUrl: book.preview_url || "",
    publicationYear: book.publication_year || "",
    status: book.status || "draft",
    featured: book.featured || false,
  };
}

export default function AdminBooksPage() {
  const [books, setBooks] = useState<BookRow[]>([]);
  const [showForm, setShowForm] = useState(true);
  const [editingBookId, setEditingBookId] = useState("");
  const [form, setForm] = useState<BookForm>(emptyForm);
  const [search, setSearch] = useState("");

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [bookFile, setBookFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function loadBooks() {
      setLoading(true);
      setErrorMessage("");

      try {
        const data = await fetchAdminBooks();
        setBooks(data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load books."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return books;

    return books.filter((book) =>
      [
        book.title,
        book.author,
        book.publisher,
        book.isbn,
        book.category,
        book.language,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [books, search]);

  const isEditing = Boolean(editingBookId);

  function updateField(name: keyof BookForm, value: string | boolean) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setCoverFile(null);
    setBookFile(null);
    setEditingBookId("");
  }

  function startEdit(book: BookRow) {
    setEditingBookId(book.id);
    setForm(bookToForm(book));
    setCoverFile(null);
    setBookFile(null);
    setShowForm(true);
    setErrorMessage("");
    setSuccessMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const isFree = form.pricingType === "Free";

    try {
      let finalCoverUrl = form.coverUrl.trim();
      let finalFileUrl = form.fileUrl.trim();

      if (coverFile) {
        finalCoverUrl = await uploadPublicImage(coverFile, "book-covers");
      }

      if (bookFile) {
        finalFileUrl = await uploadPrivateBookFile(bookFile, "books");
      }

      const input: CreateBookInput = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        isbn: form.isbn.trim(),
        author: form.author.trim(),
        publisher: form.publisher.trim(),
        category: form.category.trim() || "General",
        language: form.language,
        description: form.description.trim(),
        price: isFree ? 0 : Number(form.price || 0),
        is_free: isFree,
        cover_url: finalCoverUrl,
        file_url: finalFileUrl,
        preview_url: form.previewUrl.trim(),
        publication_year: form.publicationYear.trim(),
        status: form.status as "draft" | "published",
        featured: form.featured,
      };

      if (!input.title) {
        throw new Error("Book title is required.");
      }

      if (!input.cover_url) {
        throw new Error("Upload a cover image or paste a cover image URL.");
      }

      if (isEditing) {
        const updatedBook = await updateBook(editingBookId, input);

        setBooks((current) =>
          current.map((book) =>
            book.id === updatedBook.id ? updatedBook : book
          )
        );

        resetForm();
        setSuccessMessage("Book updated successfully.");
      } else {
        const newBook = await createBook(input);

        setBooks((current) => [newBook, ...current]);
        resetForm();
        setSuccessMessage("Book saved successfully.");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to save book."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(book: BookRow) {
    const confirmed = window.confirm(
      `Delete "${book.title}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(book.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await deleteBook(book.id);

      setBooks((current) => current.filter((item) => item.id !== book.id));

      if (editingBookId === book.id) {
        resetForm();
      }

      setSuccessMessage("Book deleted successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete book."
      );
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 rounded-[2.5rem] bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
            Books
          </p>

          <h2 className="mt-2 text-4xl font-black text-[#2a160c]">
            Manage books
          </h2>

          <p className="mt-2 text-[#6f5947]">
            Add, edit, delete, publish, feature, upload covers, and attach book
            files.
          </p>
        </div>

        <button
          onClick={() => setShowForm((value) => !value)}
          className="btn-primary inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-black"
        >
          <Plus size={18} />
          {showForm ? "Hide form" : "Add book"}
        </button>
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

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-[2rem] border border-[#eadfce] bg-white p-6 shadow-sm"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <BookOpen className="text-[#9b6b43]" />

              <h3 className="text-2xl font-black text-[#2a160c]">
                {isEditing ? "Edit book" : "Add new book"}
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
              label="Book title"
              value={form.title}
              onChange={(value) => updateField("title", value)}
            />

            <Input
              label="Subtitle"
              value={form.subtitle}
              onChange={(value) => updateField("subtitle", value)}
            />

            <Input
              label="ISBN"
              value={form.isbn}
              onChange={(value) => updateField("isbn", value)}
            />

            <Input
              label="Author"
              value={form.author}
              onChange={(value) => updateField("author", value)}
            />

            <Input
              label="Publisher"
              value={form.publisher}
              onChange={(value) => updateField("publisher", value)}
            />

            <Input
              label="Category"
              value={form.category}
              onChange={(value) => updateField("category", value)}
            />

            <Select
              label="Language"
              value={form.language}
              options={[
                "English",
                "Amharic",
                "Afaan Oromo",
                "Tigrigna",
                "Other",
              ]}
              onChange={(value) => updateField("language", value)}
            />

            <Select
              label="Free or paid?"
              value={form.pricingType}
              options={["Free", "Paid"]}
              onChange={(value) => updateField("pricingType", value)}
            />

            {form.pricingType === "Paid" && (
              <Input
                label="Price in ETB"
                value={form.price}
                onChange={(value) => updateField("price", value)}
              />
            )}

            <Input
              label="Publication year"
              value={form.publicationYear}
              onChange={(value) => updateField("publicationYear", value)}
            />

            <FileInput
              label="Upload cover image"
              accept="image/*"
              file={coverFile}
              onChange={setCoverFile}
            />

            <Input
              label="Or paste cover image URL"
              value={form.coverUrl}
              onChange={(value) => updateField("coverUrl", value)}
            />

            <FileInput
              label="Upload book file/PDF"
              accept=".pdf,.epub,application/pdf,application/epub+zip"
              file={bookFile}
              onChange={setBookFile}
            />

            <Input
              label="Or paste external book file URL"
              value={form.fileUrl}
              onChange={(value) => updateField("fileUrl", value)}
            />

            <Input
              label="Preview/sample file URL"
              value={form.previewUrl}
              onChange={(value) => updateField("previewUrl", value)}
            />

            <Select
              label="Status"
              value={form.status}
              options={["draft", "published"]}
              onChange={(value) => updateField("status", value)}
            />
          </div>

          <label className="mt-5 block">
            <span className="font-bold text-[#2a160c]">Description</span>

            <textarea
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              rows={5}
              className="mt-2 w-full rounded-2xl border border-[#eadfce] px-4 py-3 outline-none focus:border-[#9b6b43]"
              placeholder="Write a short book description..."
            />
          </label>

          <label className="mt-5 flex items-center gap-3 rounded-2xl bg-[#f8f3ea] p-4 font-bold text-[#2a160c]">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) =>
                updateField("featured", event.target.checked)
              }
            />
            Feature this book on the landing page
          </label>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 font-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={18} />
            {saving
              ? isEditing
                ? "Updating..."
                : "Saving..."
              : isEditing
                ? "Update book"
                : "Save book"}
          </button>
        </form>
      )}

      <div className="mt-6 rounded-3xl border border-[#eadfce] bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Search className="text-[#9b6b43]" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search books..."
            className="w-full bg-transparent outline-none"
          />
        </div>
      </div>

      <div className="mt-6 grid gap-4">
        {loading && (
          <div className="rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            Loading books...
          </div>
        )}

        {!loading && filteredBooks.length === 0 && (
          <div className="rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            No books found. Add your first Poimen book above.
          </div>
        )}

        {filteredBooks.map((book) => (
          <div
            key={book.id}
            className="rounded-[2rem] border border-[#eadfce] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-black text-[#2a160c]">
                    {book.title}
                  </h3>

                  {book.featured && (
                    <span className="rounded-full bg-[#f3d0a1] px-3 py-1 text-xs font-black text-[#2a160c]">
                      Featured
                    </span>
                  )}

                  <span className="rounded-full bg-[#f8f3ea] px-3 py-1 text-xs font-black text-[#6f5947]">
                    {book.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-[#6f5947]">
                  ISBN: {book.isbn || "—"} • Author: {book.author || "—"} •
                  Publisher: {book.publisher || "—"}
                </p>

                <p className="mt-1 text-sm text-[#6f5947]">
                  {book.category} • {book.language} •{" "}
                  {book.is_free ? "Free" : `${book.price} ETB`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap gap-3 text-sm font-bold text-[#6f5947]">
                  <span className="flex items-center gap-1">
                    <Heart size={16} /> {book.love_count}
                  </span>

                  <span className="flex items-center gap-1">
                    <Download size={16} /> {book.download_count}
                  </span>

                  <span className="flex items-center gap-1">
                    <MessageCircle size={16} /> {book.comment_count}
                  </span>
                </div>

                <button
                  onClick={() => startEdit(book)}
                  className="btn-outline inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-black"
                >
                  <Edit size={16} />
                  Edit
                </button>

                <button
                  onClick={() => {
                    void handleDelete(book);
                  }}
                  disabled={deletingId === book.id}
                  className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Trash2 size={16} />
                  {deletingId === book.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="font-bold text-[#2a160c]">{label}</span>

      <input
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
  const inputId = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="block">
      <span className="font-bold text-[#2a160c]">{label}</span>

      <label
        htmlFor={inputId}
        className="mt-2 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-dashed border-[#d7ad7d] bg-[#f8f3ea] px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9b6b43] hover:bg-[#efe3d2]"
      >
        <div className="flex min-w-0 items-center gap-3 text-[#6f5947]">
          <Upload size={20} className="shrink-0 text-[#9b6b43]" />

          <span className="truncate text-sm font-black">
            {file ? file.name : "No file selected"}
          </span>
        </div>

        <span className="shrink-0 rounded-full bg-[#3d2415] px-4 py-2 text-sm font-black text-white transition hover:bg-[#5a321d]">
          Choose file
        </span>
      </label>

      <input
        id={inputId}
        type="file"
        accept={accept}
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        className="hidden"
      />
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="font-bold text-[#2a160c]">{label}</span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-[#eadfce] bg-white px-4 py-3 outline-none focus:border-[#9b6b43]"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}