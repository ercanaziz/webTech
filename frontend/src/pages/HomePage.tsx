import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getUpcomingEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";

function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Yaklaşanlar /events/upcoming'ten gelir: "bugünden sonrası" hesabını backend yapar
  useEffect(() => {
    let iptal = false;

    getUpcomingEvents()
      .then((list) => {
        if (!iptal) setEvents(list);
      })
      .catch((err: unknown) => {
        if (!iptal) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!iptal) setLoading(false);
      });

    return () => {
      iptal = true;
    };
  }, []);

  return (
    <>
      <p className="giris-metni">
        Fakültedeki seminer, atölye ve söyleşileri tek yerden takip edin.
        Yaklaşan etkinlikleri görün, detaylarını inceleyin ve yeni etkinlik
        ekleyin.
      </p>
      <h2 className="bolum-baslik">Yaklaşan Etkinlikler</h2>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <EventList events={events} emptyText="Henüz etkinlik yok." />
      )}

      <p>
        <Link className="buton" to="/events">
          Tüm etkinlikleri gör →
        </Link>
      </p>
    </>
  );
}

export default HomePage;
