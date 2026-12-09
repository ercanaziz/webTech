import { Link } from "react-router-dom";
import type { CampusEvent } from "../../types/campus-event";
import { apiDateToInput, formatDate } from "../../utils/format-date";

interface EventDetailProps {
  event: CampusEvent;
  canEdit: boolean; // giriş yapan kullanıcı bu etkinliğin sahibi mi?
}

function EventDetail({ event, canEdit }: EventDetailProps) {
  return (
    <article className="detay">
      <div className="detay-icerik">
        <figure>
          <img
            src="/afis.svg"
            alt={`${event.title} etkinlik afişi`}
            width={600}
            height={360}
          />
          <figcaption>Şekil 1: etkinlik afişi</figcaption>
        </figure>

        <dl>
          <dt>Tarih</dt>
          <dd>
            <time dateTime={`${apiDateToInput(event.date)}T${event.time}`}>
              {formatDate(event.date)}, {event.time}
            </time>
          </dd>
          <dt>Yer</dt>
          <dd>{event.location}</dd>
          <dt>Kategori</dt>
          <dd>{event.category}</dd>
          <dt>Kontenjan</dt>
          <dd>{event.capacity}</dd>
        </dl>

        <p className="detay-aciklama">{event.description}</p>

        <p className="detay-butonlar">
          {/* Bağlantı yalnızca sahibine görünür; asıl kontrol backend'dedir (403) */}
          {canEdit && (
            <Link className="buton" to={`/admin/${event._id}/edit`}>
              Bu etkinliği güncelle
            </Link>
          )}
          <Link className="buton buton-ikincil" to="/events">
            ← Listeye dön
          </Link>
        </p>
      </div>
    </article>
  );
}

export default EventDetail;
