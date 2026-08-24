/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { DEMO_USERS } from "../data/seed";
import { loadJSON, saveJSON } from "../lib/storage";

const AuthContext =
  globalThis.__reewaliAuthContext ??
  (globalThis.__reewaliAuthContext = createContext(null));

const USERS_KEY = "auth_users";

function loadUsers() {
  return loadJSON(USERS_KEY, DEMO_USERS);
}

function defaultAdminUser() {
  const admin = DEMO_USERS.find((u) => u.role === "ADMIN");
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    phone: admin.phone,
    status: admin.status,
  };
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers);
  const [user] = useState(defaultAdminUser);

  const persistUsers = useCallback((next) => {
    setUsers(next);
    saveJSON(USERS_KEY, next);
  }, []);

  const upsertAuthUser = useCallback(
    (member) => {
      const list = loadUsers();
      const idx = list.findIndex(
        (u) => u.email.toLowerCase() === member.email.toLowerCase()
      );
      const record = {
        id: member.id,
        name: member.name,
        email: member.email,
        phone: member.phone || "",
        role: member.role,
        status: member.status || "Active",
        password:
          member.password ||
          (idx >= 0 ? list[idx].password : "changeme123"),
      };

      const next =
        idx >= 0
          ? list.map((u, i) => (i === idx ? { ...u, ...record } : u))
          : [...list, record];

      persistUsers(next);
    },
    [persistUsers]
  );

  const removeAuthUser = useCallback(
    (email) => {
      const list = loadUsers().filter(
        (u) =>
          u.email.toLowerCase() !== email.toLowerCase() &&
          u.role !== "ADMIN"
      );
      // Always keep at least the seeded admin
      const admin = DEMO_USERS.find((u) => u.role === "ADMIN");
      const hasAdmin = list.some(
        (u) => u.email.toLowerCase() === admin.email.toLowerCase()
      );
      persistUsers(hasAdmin ? list : [admin, ...list]);
    },
    [persistUsers]
  );

  const value = useMemo(
    () => ({
      user,
      users,
      isAuthenticated: true,
      isAdmin: user?.role === "ADMIN",
      canAccessAdmin: true,
      upsertAuthUser,
      removeAuthUser,
    }),
    [user, users, upsertAuthUser, removeAuthUser]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
