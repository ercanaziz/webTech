import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CATEGORIES } from "../../types/campus-event";
import type { EventFormData, EventFormErrors } from "../../types/campus-event";
import { validateEvent } from "../../utils/validate-event";
import { getErrorMessage } from "../../api/client";
import { ErrorMessage } from "../common/StatusMessage";

interface EventFormProps {
  initialData: EventFormData;
  submitText: string;
  // API isteği: başarısız olursa hata fırlatır, form yakalayıp mesaj gösterir
  onSubmit: (data: EventFormData) => Promise<void>;
}

function EventForm({ initialData, submitText, onSubmit }: EventFormProps) {
  const [data, setData] = useState<EventFormData>(initialData);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // disabled düğme bir sonraki render'da devreye girer; aynı anda gelen
  // ikinci tıklamayı ref hemen durdurur. Çift tıklama tek kayıt oluşturur.
  const gonderiliyor = useRef(false);

  // Tek handleChange bütün alanlara yeter: name'e bakar
  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    setData({ ...data, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (gonderiliyor.current) return;

    const found = validateEvent(data);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    gonderiliyor.current = true;
    setSubmitting(true);
    setSubmitError("");

    try {
      // Başarılıysa sayfa başka adrese geçer; düğmeyi yeniden açmaya gerek yok
      await onSubmit(data);
    } catch (err) {
      // Hata olursa kullanıcı sayfada kalır, yazdıkları silinmez, düğme yeniden açılır
      setSubmitError(getErrorMessage(err));
      gonderiliyor.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {submitError && <ErrorMessage message={submitError} />}

      <p>
        <label htmlFor="title">Etkinlik adı</label>
        <input
          type="text"
          id="title"
          name="title"
          maxLength={80}
          value={data.title}
          onChange={handleChange}
          aria-invalid={errors.title ? true : undefined}
        />
        <span className="hata-metni">{errors.title}</span>
      </p>

      <p>
        <label htmlFor="category">Kategori</label>
        <select
          id="category"
          name="category"
          value={data.category}
          onChange={handleChange}
          aria-invalid={errors.category ? true : undefined}
        >
          <option value="">Seçiniz</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <span className="hata-metni">{errors.category}</span>
      </p>

      <p>
        <label htmlFor="date">Tarih</label>
        <input
          type="date"
          id="date"
          name="date"
          value={data.date}
          onChange={handleChange}
          aria-invalid={errors.date ? true : undefined}
        />
        <span className="hata-metni">{errors.date}</span>
      </p>

      <p>
        <label htmlFor="time">Saat</label>
        <input
          type="time"
          id="time"
          name="time"
          value={data.time}
          onChange={handleChange}
          aria-invalid={errors.time ? true : undefined}
        />
        <span className="hata-metni">{errors.time}</span>
      </p>

      <p>
        <label htmlFor="location">Yer</label>
        <input
          type="text"
          id="location"
          name="location"
          maxLength={80}
          value={data.location}
          onChange={handleChange}
          aria-invalid={errors.location ? true : undefined}
        />
        <span className="hata-metni">{errors.location}</span>
      </p>

      <p>
        <label htmlFor="capacity">Kontenjan</label>
        <input
          type="number"
          id="capacity"
          name="capacity"
          min={1}
          max={1000}
          value={data.capacity}
          onChange={handleChange}
          aria-invalid={errors.capacity ? true : undefined}
        />
        <span className="hata-metni">{errors.capacity}</span>
      </p>

      <p>
        <label htmlFor="description">Açıklama</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          maxLength={500}
          value={data.description}
          onChange={handleChange}
          aria-invalid={errors.description ? true : undefined}
        />
        <span className="hata-metni">{errors.description}</span>
      </p>

      <p>
        <button type="submit" disabled={submitting}>
          {submitting ? "Gönderiliyor..." : submitText}
        </button>
      </p>
    </form>
  );
}

export default EventForm;
