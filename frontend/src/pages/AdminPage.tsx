import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import { getErrorMessage } from "../api/client";
import { formatDate } from "../utils/format-date";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";

function AdminPage() {
  const { user } = useAuth();
  const { events, loading, error, deleteEvent } = useEvents();

  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string, title: string) {
    // Önce onay, sonra API, en son ekran
    if (!window.confirm(`"${title}" silinsin mi?`)) return;

    setDeleteError("");
    setDeletingId(id);
    try {
      // Başarılıysa context satırı listeden çıkarır; sayfa yenilemeye gerek kalmaz
      await deleteEvent(id);
    } catch (err) {
      // Düğme gizli olsa da son sözü backend söyler: 403 gelirse mesajı göster
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Yönetimi</h2>
      <p>
        <Link className="buton" to="/admin/new">
          + Yeni etkinlik
        </Link>
      </p>

      {deleteError && <ErrorMessage message={deleteError} />}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : events.length === 0 ? (
        <p className="sonuc bos">Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th>Etkinlik</th>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => {
              // Düzenle ve Sil yalnızca etkinliğin sahibine görünür
              const sahibi = user?._id === event.owner;

              return (
                <tr key={event._id}>
                  <td data-baslik="Etkinlik">
                    <Link to={`/events/${event._id}`}>{event.title}</Link>
                  </td>
                  <td data-baslik="Tarih">{formatDate(event.date)}</td>
                  <td data-baslik="Kategori">{event.category}</td>
                  <td className="islemler">
                    {sahibi && (
                      <>
                        <Link className="buton" to={`/admin/${event._id}/edit`}>
                          Düzenle
                        </Link>
                        <button
                          type="button"
                          className="buton buton-sil"
                          disabled={deletingId === event._id}
                          onClick={() => handleDelete(event._id, event.title)}
                        >
                          Sil
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}

export default AdminPage;
