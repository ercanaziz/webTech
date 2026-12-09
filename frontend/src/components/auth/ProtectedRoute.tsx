import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Loading } from "../common/StatusMessage";

// Giriş isteyen sayfaları sarar: yönetim, ekleme, düzenleme.
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  // Token kontrolü bitmeden karar verilmez. Beklenmezse giriş yapmış kullanıcı
  // sayfayı yenileyince /auth/me yanıtı gelmeden giriş sayfasına atılırdı.
  if (loading) return <Loading />;

  // Navigate render edildiği anda kullanıcıyı giriş sayfasına gönderir
  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
}

export default ProtectedRoute;
