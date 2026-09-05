  import { createContext, useContext, useState, useEffect } from "react";
  import api from "../api/axios";

  const AuthContext = createContext(null);

  export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const token = localStorage.getItem("admin_token");

      if (!token) {
        setLoading(false);
        return;
      }

      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      api
        .get("/me")
        .then((response) => setUser(response.data))
        .catch(() => localStorage.removeItem("admin_token"))
        .finally(() => setLoading(false));
    }, []);

    const login = async (email, password) => {
      const response = await api.post("/login", { email, password });
      localStorage.setItem("admin_token", response.data.token);
      api.defaults.headers.common["Authorization"] =
        `Bearer ${response.data.token}`;
      setUser(response.data.user);
    };

    const logout = async () => {
      await api.post("/logout");
      localStorage.removeItem("admin_token");
      delete api.defaults.headers.common["Authorization"];
      setUser(null);
    };

    return (
      <AuthContext.Provider value={{ user, loading, login, logout }}>
        {children}
      </AuthContext.Provider>
    );
  }

  export function useAuth() {
    return useContext(AuthContext);
  }
