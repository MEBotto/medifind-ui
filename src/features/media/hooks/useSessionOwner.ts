import { useMemo } from "react";
import { useAppSelector } from "@/app/hooks";
export function useSessionOwner() {
  const id = useAppSelector(s => s.auth.session?.user.id);
  const role = useAppSelector(s => s.auth.session?.user.role);
  const generation = useAppSelector(s => s.auth.generation);
  return useMemo(() => id ? { userId: id, generation, ...(role ? { role } : {}) } : null, [id, role, generation]);
}
