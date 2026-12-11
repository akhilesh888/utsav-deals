import { createContext, useContext, useEffect, useState } from "react";

const AdminAuthContext = createContext(null);

const API_BASE = "/ud-api/admin";

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = sessionStorage.getItem("ud_admin_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE}/verify`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setAdmin(data.user);
        } else {
          sessionStorage.removeItem("ud_admin_token");
          setAdmin(null);
        }
      } catch (error) {
        console.error("Admin verification failed:", error);
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, []);

  const login = async (username, password) => {
    const response = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Admin login failed.");
    }

    sessionStorage.setItem("ud_admin_token", data.token);
    setAdmin(data.user);

    return data.user;
  };

  const logout = () => {
    sessionStorage.removeItem("ud_admin_token");
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider.");
  }

  return context;
}
