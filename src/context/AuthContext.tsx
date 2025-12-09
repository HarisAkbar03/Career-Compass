import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "../firebaseConfig";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("AuthProvider: Setting up auth listener");
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      console.log("AuthProvider: Auth state changed:", firebaseUser?.email || "null");
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsub;
  }, []);

  const logout = async () => {
    try {
      console.log("AuthContext: Logging out...");
      await signOut(auth);
      setUser(null);
      console.log("AuthContext: Logged out successfully");
    } catch (error) {
      console.error("AuthContext: Logout error:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};