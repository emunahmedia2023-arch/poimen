import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { fetchGalleryItems } from "../services/contentService";
import type { GalleryRow } from "../services/contentService";

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadGallery() {
      setLoading(true);
      setErrorMessage("");

      try {
        const data = await fetchGalleryItems();
        setItems(data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load gallery."
        );
      } finally {
        setLoading(false);
      }
    }

    loadGallery();
  }, []);

  return (
    <main className="px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-[2.5rem] bg-white px-6 py-12 shadow-sm md:px-12">
          <p className="text-sm font-black uppercase tracking-[0.25em] text-[#9b6b43]">
            Ministry Gallery
          </p>

          <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight text-[#2a160c] md:text-6xl">
            A visual story of ministry work, events, teaching, and outreach.
          </h1>
        </div>

        {errorMessage && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-800">
            {errorMessage}
          </div>
        )}

        {loading && (
          <div className="mt-8 rounded-[2rem] bg-white p-6 text-[#6f5947] shadow-sm">
            Loading gallery...
          </div>
        )}

        {!loading && items.length === 0 && (
          <div className="mt-8 rounded-[2rem] bg-white p-8 text-center shadow-sm">
            <h2 className="text-2xl font-black text-[#2a160c]">
              No gallery photos yet
            </h2>

            <p className="mt-2 text-[#6f5947]">
              Add published photos from the admin dashboard.
            </p>
          </div>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-[2rem] border border-[#eadfce] bg-white shadow-sm"
            >
              <img
                src={item.image_url}
                alt={item.title}
                className="h-72 w-full object-cover"
              />

              <div className="p-5">
                <p className="text-sm font-black text-[#9b6b43]">
                  {item.category}
                </p>

                <h2 className="mt-2 text-lg font-black text-[#2a160c]">
                  {item.title}
                </h2>

                {item.description && (
                  <p className="mt-2 text-sm leading-6 text-[#6f5947]">
                    {item.description}
                  </p>
                )}

                <p className="mt-4 flex items-center gap-1 text-sm font-bold text-[#6f5947]">
                  <Heart size={16} /> {item.love_count} loves
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}