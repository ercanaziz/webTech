import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type {
  CampusEvent,
  Category,
  EventFormData,
  EventPayload,
} from "../types/campus-event";
import * as eventService from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { inputDateToApi, sortKey } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<CampusEvent>;
  updateEvent: (id: string, data: EventFormData) => Promise<CampusEvent>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevirir:
// kontenjan sayıya, tarih GG-AA-YYYY'ye. owner eklenmez, onu backend belirler.
function toPayload(data: EventFormData): EventPayload {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    capacity: Number(data.capacity),
    date: inputDateToApi(data.date),
    time: data.time,
    location: data.location.trim(),
    description: data.description.trim(),
  };
}

// Backend listeyi tarihe göre sıralı verir; ekleme ve güncellemeden sonra da öyle kalsın
function byDate(list: CampusEvent[]): CampusEvent[] {
  return [...list].sort((a, b) =>
    sortKey(a.date, a.time).localeCompare(sortKey(b.date, b.time)),
  );
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bileşen ilk açıldığında liste API'den istenir.
  // Bağımlılık dizisi boş: yalnızca bir kez çalışır, yoksa istek sonsuz tekrar ederdi.
  useEffect(() => {
    let iptal = false;

    eventService
      .getEvents()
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

  // Sıra her üçünde aynı: önce API, yanıt gelince state.
  // İstek başarısız olursa hata fırlar, state'e dokunulmaz; ekran yalan söylemez.

  async function addEvent(data: EventFormData): Promise<CampusEvent> {
    const created = await eventService.createEvent(toPayload(data));
    // Listeye form verisi değil backend'in yanıtı eklenir: _id ve owner yalnızca onda var
    setEvents((prev) => byDate([...prev, created]));
    return created;
  }

  async function updateEvent(
    id: string,
    data: EventFormData,
  ): Promise<CampusEvent> {
    const updated = await eventService.updateEvent(id, toPayload(data));
    setEvents((prev) => byDate(prev.map((e) => (e._id === id ? updated : e))));
    return updated;
  }

  async function deleteEvent(id: string): Promise<void> {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider
      value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}
    >
      {children}
    </EventsContext.Provider>
  );
}

// Custom hook: useContext'i kısaltır, Provider yoksa hata verir
export function useEvents(): EventsContextValue {
  const value = useContext(EventsContext);
  if (value === null) {
    throw new Error("useEvents yalnızca EventsProvider içinde kullanılabilir.");
  }
  return value;
}
