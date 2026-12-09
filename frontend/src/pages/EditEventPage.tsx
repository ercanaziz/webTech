import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { CampusEvent, EventFormData } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import { apiDateToInput } from "../utils/format-date";
import EventForm from "../components/forms/EventForm";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";

// API'den gelen etkinliği formun tuttuğu biçime çevirir:
// kontenjan metne, tarih kutunun istediği YYYY-AA-GG'ye
function toFormData(event: CampusEvent): EventFormData {
  return {
    title: event.title,
    category: event.category,
    capacity: String(event.capacity),
    date: apiDateToInput(event.date),
    time: event.time,
    location: event.location,
    description: event.description,
  };
}

function EditEventPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { updateEvent } = useEvents();
  const navigate = useNavigate();

  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Sayfa kendi verisini kendisi ister; adres elle yazılarak da açılabilir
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

  const geriDon = (
    <p>
      <Link className="buton buton-ikincil" to="/admin">
        ← Yönetime dön
      </Link>
    </p>
  );

  if (loading) return <Loading />;

  if (error || !event) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
        <ErrorMessage message={error || "Kayıt bulunamadı."} />
        {geriDon}
      </>
    );
  }

  // Düğme gizli olsa da adres elle yazılabilir: sahibi değilse form yerine mesaj
  if (user?._id !== event.owner) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
        <ErrorMessage message="Bu etkinlik size ait değil." />
        {geriDon}
      </>
    );
  }

  async function handleSubmit(data: EventFormData) {
    if (!event) return;
    await updateEvent(event._id, data);
    navigate("/admin");
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      <EventForm
        key={event._id}
        initialData={toFormData(event)}
        submitText="Güncelle"
        onSubmit={handleSubmit}
      />
    </>
  );
}

export default EditEventPage;
