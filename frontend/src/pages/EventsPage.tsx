import { useEffect, useState } from "react";
import type { CampusEvent, Category } from "../types/campus-event";
import { getEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";

// Her tuşta istek atmamak için yazma bittikten sonra beklenen süre
const BEKLEME_MS = 300;

function EventsPage() {
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Arama metni ya da kategori değişince liste yeniden istenir:
  // /events?search=...&category=...  Süzmeyi backend yapar, burada filter yok.
  useEffect(() => {
    let iptal = false;

    const zamanlayici = setTimeout(() => {
      setLoading(true);

      getEvents({ search: searchText.trim(), category })
        .then((list) => {
          if (iptal) return;
          setEvents(list);
          setError("");
        })
        .catch((err: unknown) => {
          if (!iptal) setError(getErrorMessage(err));
        })
        .finally(() => {
          if (!iptal) setLoading(false);
        });
    }, BEKLEME_MS);

    // Yeni tuşa basılınca eski zamanlayıcı ve geç gelen eski yanıt geçersiz olur
    return () => {
      iptal = true;
      clearTimeout(zamanlayici);
    };
  }, [searchText, category]);


  return (
    <>
      <h2 className="bolum-baslik">Tüm Etkinlikler</h2>
      <EventFilter
        searchText={searchText}
        category={category}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          {events.length > 0 && (
            <p className="sonuc" aria-live="polite">
              {events.length} etkinlik listeleniyor.
            </p>
          )}
          {/* Liste boşsa EventList "Henüz etkinlik yok." yazar */}
          <EventList events={events} columns={3} />
        </>
      )}
    </>
  );
}

export default EventsPage;
