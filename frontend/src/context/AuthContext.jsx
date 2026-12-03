
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  async function getCurrentUser() {
    try {
      const response = await fetch("https://sizzling-spoon.onrender.com/api/me", {
        credentials: "include"
      });

      if (!response.ok) {
        setCurrentUser(null);
        return;
      }

      const data = await response.json();
      setCurrentUser(data);

    } catch (error) {
      console.log(error);
      setCurrentUser(null);
    } finally {
      setLoadingUser(false);
    }
  }

  async function logout() {
    const response = await fetch("https://sizzling-spoon.onrender.com/api/logout", {
      method: "GET",
      credentials: "include"
    });

    if (response.ok) {
      setCurrentUser(null);
    }
  }

  useEffect(() => {
    getCurrentUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{ currentUser, setCurrentUser, getCurrentUser, logout, loadingUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
