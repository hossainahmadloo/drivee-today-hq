import { createContext, useContext, useState } from "react";
import type { Role } from "@/lib/mock-data";

const RoleCtx = createContext<{ role: Role; setRole: (r: Role) => void; name: string }>({
  role: "owner",
  setRole: () => {},
  name: "Diane",
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>("owner");
  const name = role === "bdc" ? "Sarah" : role === "manager" ? "Mike" : "Diane";
  return <RoleCtx.Provider value={{ role, setRole, name }}>{children}</RoleCtx.Provider>;
}

export const useRole = () => useContext(RoleCtx);
