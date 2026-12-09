import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="menu">
      <NavLink to="/" end>
        Ana Sayfa
      </NavLink>
      <NavLink to="/events">Etkinlikler</NavLink>

      {/* Menü oturuma göre değişir. Token kontrolü bitmeden (loading)
          Giriş/Kayıt gösterilmez; yoksa yenilemede bir an yanlış menü görünürdü. */}
      {user ? (
        <>
          <NavLink to="/admin">Yönetim</NavLink>
          <span className="menu-kullanici" title={user.email}>
            {user.name}
          </span>
          <button type="button" className="menu-cikis" onClick={handleLogout}>
            Çıkış
          </button>
        </>
      ) : (
        !loading && (
          <>
            <NavLink to="/login">Giriş</NavLink>
            <NavLink to="/register">Kayıt</NavLink>
          </>
        )
      )}
    </nav>
  );
}

export default Navigation;
