import { useState } from "react";
import { toast } from "sonner";
import { useSetMyAvatarMutation } from "../profileApi";
import type { ProfileOwner } from "../types/profile.types";
export function useAccountAvatar(owner: ProfileOwner) {
  const [open, setOpen] = useState(false);
  const [mutate, { isLoading }] = useSetMyAvatarMutation();
  async function save(file: Blob) {
    await mutate({ owner, file }).unwrap();
    toast.success("Foto de perfil actualizada");
  }
  async function remove() {
    try {
      await mutate({ owner }).unwrap();
      toast.success("Foto de perfil eliminada");
    } catch {
      toast.error("No se pudo eliminar la foto de perfil");
    }
  }
  return { open, setOpen, isLoading, save, remove };
}
