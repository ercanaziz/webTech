import { useNavigate } from "react-router-dom";
import type { EventFormData } from "../types/campus-event";
import { useEvents } from "../context/EventsContext";
import EventForm from "../components/forms/EventForm";

const emptyForm: EventFormData = {
  title: "",
  category: "",
  capacity: "",
  date: "",
  time: "",
  location: "",
  description: "",
};

function AddEventPage() {
  const { addEvent } = useEvents();
  const navigate = useNavigate();

  // addEvent API yanıtını bekler. Başarılıysa yönetim sayfasına geçilir;
  // hata fırlarsa (401, 400...) EventForm yakalar ve üstünde mesaj gösterir.
  async function handleSubmit(data: EventFormData) {
    await addEvent(data);
    navigate("/admin");
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Ekle</h2>
      <EventForm
        initialData={emptyForm}
        submitText="Kaydet"
        onSubmit={handleSubmit}
      />
    </>
  );
}

export default AddEventPage;
