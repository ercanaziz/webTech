import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types/user";
import * as authService from "../api/auth-service";
import { TOKEN_KEY, getErrorStatus } from "../api/client";

interface AuthContextValue {
  user: User | null; // giriş yapan kullanıcı ya da null
  loading: boolean; // sayfa açılırken token kontrol ediliyor mu?
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Token yoksa kontrol edilecek bir şey de yok: loading baştan false
  const [loading, setLoading] = useState(
    () => localStorage.getItem(TOKEN_KEY) !== null,
  );

  // Sayfa yenilenince state sıfırlanır ama token localStorage'da durur.
  // Uygulama açılırken token varsa /auth/me'ye "ben kimim?" diye sorulur.
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY) === null) return;

    let iptal = false;

    authService
      .getCurrentUser()
      .then((current) => {
        if (!iptal) setUser(current);
      })
      .catch((err: unknown) => {
        // 401: token bozuk ya da süresi dolmuş, artık işe yaramaz
        if (getErrorStatus(err) === 401) {
          localStorage.removeItem(TOKEN_KEY);
        }
      })
      .finally(() => {
        if (!iptal) setLoading(false);
      });

    return () => {
      iptal = true;
    };
  }, []);

  async function login(email: string, password: string): Promise<User> {
    const result = await authService.login(email, password);
    localStorage.setItem(TOKEN_KEY, result.token);
    setUser(result.user);
    return result.user;
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook: useContext'i kısaltır, Provider yoksa hata verir
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (value === null) {
    throw new Error("useAuth yalnızca AuthProvider içinde kullanılabilir.");
  }
  return value;
}
