// Backend'in döndürdüğü kullanıcı (parola hash'i hiçbir yanıtta yoktur)
export interface User {
  _id: string;
  name: string;
  email: string;
}

// POST /auth/login yanıtı
export interface LoginResponse {
  token: string;
  user: User;
}
