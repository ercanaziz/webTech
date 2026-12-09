import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import EventDetail from "../components/events/EventDetail";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";

function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Detay listeden bulunmaz, id ile API'den istenir: adres doğrudan açılsa
  // ya da sayfa yenilense de çalışır. id değişirse istek yeniden atılır.
  useEffect(() => {
    if (!id) return;
    let iptal = false;

    getEventById(id)
      .then((found) => {
        if (iptal) return;
        setEvent(found);
        setError("");
      })
      .catch((err: unknown) => {
        if (iptal) return;
        setEvent(null);
        // Etkinlik yoksa backend 404 döner; yardımcı bunu "Kayıt bulunamadı." yapar
        setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!iptal) setLoading(false);
      });

    return () => {
      iptal = true;
      setLoading(true);
    };
  }, [id]);

  if (loading) return <Loading />;

  if (error || !event) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik Detayı</h2>
        <ErrorMessage message={error || "Kayıt bulunamadı."} />
        <p>
          <Link className="buton buton-ikincil" to="/events">
            ← Listeye dön
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">{event.title}</h2>
      <EventDetail event={event} canEdit={user?._id === event.owner} />
    </>
  );
}

export default EventDetailPage;
