import {
  ArrowRight,
  BookOpen,
  Download,
  Heart,
  MessageCircle,
  Newspaper,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchFeaturedBooks,
  fetchPublishedBooks,
} from "../services/bookService";
import type { BookRow } from "../services/bookService";
import {
  fetchGalleryItems,
  fetchUpdates,
} from "../services/contentService";
import type { GalleryRow, UpdateRow } from "../services/contentService";
import { fetchHeroSlides } from "../services/heroSlideService";
import type { HeroSlideRow } from "../services/heroSlideService";

type DisplayHeroSlide = Pick<
  HeroSlideRow,
  | "id"
  | "title"
  | "eyebrow"
  | "description"
  | "image_url"
  | "button_label"
  | "button_link"
  | "display_order"
  | "status"
  | "created_at"
>;

const fallbackHeroSlides: DisplayHeroSlide[] = [
  {
    id: "fallback-1",
    eyebrow: "Poimen Ministry",
    title: "Equipping believers through books, teaching, and ministry resources.",
    description:
      "A Christian library and book platform created to strengthen discipleship, leadership, family life, and biblical understanding.",
    image_url:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1600&q=80",
    button_label: "Explore library",
    button_link: "/library",
    display_order: 1,
    status: "published",
    created_at: "",
  },
  {
    id: "fallback-2",
    eyebrow: "Books for the Church",
    title: "Read, grow, and serve with faithful resources.",
    description:
      "Discover Christian books, ministry tools, teaching materials, and practical resources for everyday faith.",
    image_url:
      "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1600&q=80",
    button_label: "Explore library",
    button_link: "/library",
    display_order: 2,
    status: "published",
    created_at: "",
  },
  {
    id: "fallback-3",
    eyebrow: "Ministry in Action",
    title: "See what God is doing through teaching, outreach, and training.",
    description:
      "Poimen is not only a store. It is a place to share ministry work, testimonies, updates, and impact.",
    image_url:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=80",
    button_label: "Open gallery",
    button_link: "/gallery",
    display_order: 3,
    status: "published",
    created_at: "",
  },
];

const fallbackCover =
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80";

export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);

  const [books, setBooks] = useState<BookRow[]>([]);
  const [updates, setUpdates] = useState<UpdateRow[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryRow[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlideRow[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const finalSlides = useMemo<DisplayHeroSlide[]>(() => {
    return heroSlides.length > 0 ? heroSlides : fallbackHeroSlides;
  }, [heroSlides]);

  const safeSlideIndex =
    finalSlides.length > 0 ? activeSlide % finalSlides.length : 0;

  const slide = finalSlides[safeSlideIndex] ?? fallbackHeroSlides[0];

  useEffect(() => {
    const slideCount =
      heroSlides.length > 0 ? heroSlides.length : fallbackHeroSlides.length;

    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slideCount);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  useEffect(() => {
    async function loadHomeData() {
      setLoading(true);
      setErrorMessage("");

      try {
        const [
          slideRows,
          featuredBookRows,
          publishedBookRows,
          updateRows,
          galleryRows,
        ] = await Promise.all([
          fetchHeroSlides(),
          fetchFeaturedBooks(),
          fetchPublishedBooks(),
          fetchUpdates(),
          fetchGalleryItems(),
        ]);

        const finalBooks =
          featuredBookRows.length > 0
            ? featuredBookRows.slice(0, 3)
            : publishedBookRows.slice(0, 3);

        setHeroSlides(slideRows);
        setBooks(finalBooks);
        setUpdates(updateRows.slice(0, 3));
        setGalleryItems(galleryRows.slice(0, 4));
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to load homepage content."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadHomeData();
  }, []);

  return (
    <main>
      <section className="px-5 py-8 md:py-12">
        <div className="relative mx-auto min-h-[620px] max-w-7xl overflow-hidden rounded-[2.5rem] bg-[#2a160c] shadow-2xl">
          <img
            src={slide.image_url}
            alt={slide.title}
            className="absolute inset-0 h-full w-full object-cover opacity-55 transition-all duration-700"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#211006] via-[#211006]/80 to-[#211006]/30" />

          <div className="relative z-10 flex min-h-[620px] max-w-3xl flex-col justify-center px-6 py-16 md:px-14">
            <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-black text-white backdrop-blur-xl">
              <Sparkles size={16} />
              {slide.eyebrow}
            </div>

            <h1 className="text-4xl font-black leading-[1.05] tracking-tight text-white md:text-7xl">
              {slide.title}
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/85">
              {slide.description}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to={slide.button_link || "/library"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 font-black text-[#2a160c] shadow-xl transition hover:-translate-y-0.5 hover:bg-[#f8f3ea] focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                {slide.button_label || "Explore library"}
                <ArrowRight size={18} />
              </Link>

              <a
                href="#about"
                className="inline-flex items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 py-3.5 font-black text-white backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/20"
              >
                About ministry
              </a>
            </div>

            <div className="mt-10 flex gap-3">
              {finalSlides.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  className={`h-3 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white/50 ${
                    safeSlideIndex === index
                      ? "w-12 bg-white"
                      : "w-3 bg-white/40 hover:bg-white/70"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {errorMessage && (
        <section className="px-5">
          <div className="mx-auto max-w-7xl rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
            {errorMessage}
          </div>
        </section>
      )}

      <section id="about" className="px-5 py-14">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
              About the ministry
            </p>

            <h2 className="mt-3 text-4xl font-black tracking-tight text-[#2a160c] md:text-5xl">
              Poimen exists to equip the Church with accessible Christian
              resources.
            </h2>

            <p className="mt-5 text-lg leading-8 text-[#6f5947]">
              Poimen Ministry serves believers, churches, leaders, families,
              and young Christians by providing biblical books, teaching
              resources, ministry updates, and practical discipleship materials.
              The heart is simple: help people read, grow, serve, and remain
              rooted in Christ.
            </p>
          </div>

          <div className="grid gap-4">
            {[
              {
                icon: BookOpen,
                title: "Christian books",
                text: "A growing library of biblical and ministry-centered resources.",
              },
              {
                icon: ShieldCheck,
                title: "Protected access",
                text: "Paid or restricted books are only available to approved users.",
              },
              {
                icon: Heart,
                title: "Community response",
                text: "People can love, comment, and engage with books and ministry updates.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-[2rem] border border-[#eadfce] bg-white p-6 shadow-sm"
              >
                <item.icon className="text-[#9b6b43]" />

                <h3 className="mt-4 text-xl font-black text-[#2a160c]">
                  {item.title}
                </h3>

                <p className="mt-2 leading-7 text-[#6f5947]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
                Featured books
              </p>

              <h2 className="mt-3 text-4xl font-black text-[#2a160c]">
                Books people can read, love, comment on, and download.
              </h2>
            </div>

            <Link
              to="/library"
              className="inline-flex items-center gap-2 font-black text-[#7b3f1d] transition hover:text-[#2a160c]"
            >
              View all books <ArrowRight size={18} />
            </Link>
          </div>

          {loading && (
            <div className="mt-8 rounded-[2rem] bg-[#f8f3ea] p-6 text-[#6f5947]">
              Loading books...
            </div>
          )}

          {!loading && books.length === 0 && (
            <div className="mt-8 rounded-[2rem] bg-[#f8f3ea] p-8 text-center">
              <h3 className="text-2xl font-black text-[#2a160c]">
                No featured books yet
              </h3>

              <p className="mt-2 text-[#6f5947]">
                Add published books from the admin dashboard. Mark a book as
                featured to show it here.
              </p>
            </div>
          )}

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                className="overflow-hidden rounded-[2rem] border border-[#eadfce] bg-[#f8f3ea] shadow-sm"
              >
                <img
                  src={book.cover_url || fallbackCover}
                  alt={book.title}
                  className="h-72 w-full object-cover"
                />

                <div className="p-5">
                  <p className="text-sm font-black text-[#9b6b43]">
                    {book.category}
                  </p>

                  <h3 className="mt-2 text-xl font-black text-[#2a160c]">
                    {book.title}
                  </h3>

                  <p className="mt-1 text-sm text-[#6f5947]">
                    {book.author || "Unknown author"}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold text-[#6f5947]">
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

                  <div className="mt-5 flex items-center justify-between">
                    <span className="rounded-full bg-white px-4 py-2 text-sm font-black text-[#2a160c]">
                      {book.is_free ? "Free" : `${book.price} ETB`}
                    </span>

                    <Link
                      to={`/books/${book.id}`}
                      className="rounded-full bg-[#2a160c] px-5 py-2.5 text-sm font-black text-white transition hover:bg-[#3d2415] focus:outline-none focus:ring-4 focus:ring-[#3d2415]/20"
                    >
                      View book
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <Newspaper className="text-[#9b6b43]" />

            <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
              Updates & News
            </p>
          </div>

          {!loading && updates.length === 0 && (
            <div className="mt-8 rounded-[2rem] bg-white p-8 text-center shadow-sm">
              <h3 className="text-2xl font-black text-[#2a160c]">
                No updates yet
              </h3>

              <p className="mt-2 text-[#6f5947]">
                Add published updates from the admin dashboard.
              </p>
            </div>
          )}

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {updates.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-[2rem] border border-[#eadfce] bg-white shadow-sm"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-48 w-full object-cover"
                  />
                )}

                <div className="p-6">
                  <p className="text-sm font-bold text-[#9b6b43]">
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>

                  <h3 className="mt-3 text-xl font-black text-[#2a160c]">
                    {item.title}
                  </h3>

                  <p className="mt-3 leading-7 text-[#6f5947]">{item.body}</p>

                  <div className="mt-5 flex gap-4 text-sm font-bold text-[#6f5947]">
                    <span className="flex items-center gap-1">
                      <Heart size={16} /> {item.love_count}
                    </span>

                    <span className="flex items-center gap-1">
                      <MessageCircle size={16} /> {item.comment_count}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#2a160c] px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.25em] text-[#d7ad7d]">
                Ministry Gallery
              </p>

              <h2 className="mt-3 text-4xl font-black">
                Show people what the ministry is doing.
              </h2>
            </div>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 font-black text-[#f3d0a1] transition hover:text-white"
            >
              Open gallery <ArrowRight size={18} />
            </Link>
          </div>

          {!loading && galleryItems.length === 0 && (
            <div className="mt-8 rounded-[2rem] bg-white/10 p-8 text-center">
              <h3 className="text-2xl font-black">No gallery photos yet</h3>

              <p className="mt-2 text-white/70">
                Add published gallery photos from the admin dashboard.
              </p>
            </div>
          )}

          <div className="mt-8 grid gap-5 md:grid-cols-4">
            {galleryItems.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-[2rem] bg-white/10"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-64 w-full object-cover"
                />

                <div className="p-4">
                  <p className="text-sm font-bold text-[#f3d0a1]">
                    {item.category}
                  </p>

                  <h3 className="mt-1 font-black">{item.title}</h3>

                  <p className="mt-3 flex items-center gap-1 text-sm text-white/75">
                    <Heart size={16} /> {item.love_count}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}