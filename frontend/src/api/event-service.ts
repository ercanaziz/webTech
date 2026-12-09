import { api } from "./client";
import type {
  CampusEvent,
  EventPayload,
  EventQuery,
} from "../types/campus-event";

// Component'ler Axios'u doğrudan çağırmaz; bu fonksiyonları çağırır.
// Hepsi ortak istemciyi kullanır ve yanıtın data kısmını döndürür.

// Yanıt liste değilse (ör. adres yanlış, HTML döndü) sessizce geçmek yerine hata ver
function asList(data: unknown): CampusEvent[] {
  if (!Array.isArray(data)) {
    throw new Error("Beklenmeyen yanıt");
  }
  return data as CampusEvent[];
}

// GET /events  (?search= ve ?category= isteğe bağlı; süzmeyi backend yapar)
export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  const params: Record<string, string> = {};
  if (query.search) params.search = query.search;
  if (query.category) params.category = query.category;

  const response = await api.get("/events", { params });
  return asList(response.data);
}

// GET /events/upcoming: bugün ve sonrası, en yakın önce
export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const response = await api.get("/events/upcoming");
  return asList(response.data);
}

// GET /events/:id
export async function getEventById(id: string): Promise<CampusEvent> {
  const response = await api.get<CampusEvent>(`/events/${id}`);
  return response.data;
}

// POST /events (token gerekli)
export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
  const response = await api.post<CampusEvent>("/events", payload);
  return response.data;
}

// PATCH /events/:id (token gerekli, yalnızca sahibi)
export async function updateEvent(
  id: string,
  payload: EventPayload,
): Promise<CampusEvent> {
  const response = await api.patch<CampusEvent>(`/events/${id}`, payload);
  return response.data;
}

// DELETE /events/:id (token gerekli, yalnızca sahibi). Yanıt 204, gövde yok.
export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`);
}
