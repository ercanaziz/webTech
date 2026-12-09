import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { register } from "../api/auth-service";
import { getErrorMessage, getErrorStatus } from "../api/client";
import { ErrorMessage } from "../components/common/StatusMessage";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

function RegisterPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const gonderiliyor = useRef(false);

  if (user) return <Navigate to="/admin" replace />;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (gonderiliyor.current) return;

    const found: RegisterErrors = {};
    if (name.trim().length < 3) found.name = "Ad Soyad en az 3 karakter olmalı.";
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    if (password2 !== password) found.password2 = "Şifreler aynı değil.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    gonderiliyor.current = true;
    setSubmitting(true);
    setSubmitError("");

    try {
      await register(name.trim(), email.trim(), password);
      // Kayıt token vermez; aynı bilgilerle giriş yapılır, kullanıcı ikinci form doldurmaz
      await login(email.trim(), password);
      navigate("/admin");
    } catch (err) {
      setSubmitError(
        getErrorStatus(err) === 409
          ? "Bu e-posta zaten kayıtlı."
          : getErrorMessage(err),
      );
      gonderiliyor.current = false;
      setSubmitting(false);
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Kayıt Ol</h2>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {submitError && <ErrorMessage message={submitError} />}

        <p>
          <label htmlFor="name">Ad Soyad</label>
          <input
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? true : undefined}
          />
          <span className="hata-metni">{errors.name}</span>
        </p>

        <p>
          <label htmlFor="email">E-posta</label>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
          />
          <span className="hata-metni">{errors.email}</span>
        </p>

        <p>
          <label htmlFor="password">Şifre</label>
          <input
            type="password"
            id="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined}
          />
          <span className="hata-metni">{errors.password}</span>
        </p>

        <p>
          <label htmlFor="password2">Şifre (tekrar)</label>
          <input
            type="password"
            id="password2"
            name="password2"
            autoComplete="new-password"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            aria-invalid={errors.password2 ? true : undefined}
          />
          <span className="hata-metni">{errors.password2}</span>
        </p>

        <p>
          <button type="submit" disabled={submitting}>
            {submitting ? "Kayıt yapılıyor..." : "Kayıt ol"}
          </button>
        </p>

        <p className="form-linkler">
          <Link to="/login">Zaten hesabın var mı? Giriş yap</Link>
        </p>
      </form>
    </>
  );
}

export default RegisterPage;
