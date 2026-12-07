import { useRef, useState } from "react";
import { toast } from "sonner";
import { store } from "@/app/store";
import type { PharmacyOwner } from "../myPharmacyApi";
const equal = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
export function usePharmacySection<T>(
  owner: PharmacyOwner,
  remote: T,
  refresh: () => Promise<void>,
) {
  const [initial, setInitial] = useState(remote);
  const [draft, setDraft] = useState(remote);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const current = () => {
    const auth = store.getState().auth;
    return (
      auth.session?.user.id === owner.userId &&
      auth.generation === owner.generation &&
      auth.session?.user.role === "PHARMACIST"
    );
  };
  const remoteChanged = !equal(initial, remote);
  const changed = !equal(initial, draft);
  function reset() {
    if (lock.current) return;
    setInitial(remote);
    setDraft(remote);
    setError("");
    setBlocked(false);
  }
  async function save(operation: () => Promise<T>) {
    if (lock.current || blocked || remoteChanged || !changed || !current())
      return false;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await operation();
      if (!current()) return false;
      setInitial(result);
      setDraft(result);
      try {
        await refresh();
      } catch {
        if (current()) {
          setBlocked(true);
          setError(
            "Guardado confirmado. Actualizá los datos antes de volver a editar.",
          );
        }
      }
      if (current()) toast.success("Cambios guardados");
      return true;
    } catch (e) {
      if (current()) {
        const status =
          typeof e === "object" && e !== null && "status" in e
            ? e.status
            : undefined;
        const uncertain =
          typeof status !== "number" || status >= 500 || status === 409;
        setBlocked(uncertain);
        setError(
          uncertain
            ? "No pudimos confirmar el resultado. Actualizá los datos antes de reintentar."
            : "No se pudieron guardar los cambios. Revisá los datos e intentá nuevamente.",
        );
      }
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function reload() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await refresh();
      if (current()) {
        setBlocked(false);
        setError(
          "Datos actualizados. Usá Restablecer para cargar los valores del servidor.",
        );
      }
    } catch {
      setError("No se pudieron actualizar los datos.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return {
    draft,
    setDraft,
    busy,
    blocked,
    error,
    changed,
    remoteChanged,
    reset,
    save,
    reload,
  };
}
