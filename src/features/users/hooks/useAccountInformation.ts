import { useState } from "react";

import { toast } from "sonner";

import { useUpdateMyProfileMutation } from "@/features/users/profileApi";

import type {
  ProfileOwner,
  UpdatePersonalDetails,
} from "@/features/users/types/profile.types";

export function useAccountInformation(owner: ProfileOwner) {
  const [editing, setEditing] = useState(false);

  const [updateProfile, { isLoading }] = useUpdateMyProfileMutation();

  function startEditing() {
    if (!isLoading) {
      setEditing(true);
    }
  }

  function cancelEditing() {
    if (!isLoading) {
      setEditing(false);
    }
  }

  async function save(data: UpdatePersonalDetails) {
    await updateProfile({
      owner,
      data,
    }).unwrap();

    toast.success("Información personal actualizada");

    setEditing(false);
  }

  return {
    editing,
    isLoading,

    startEditing,
    cancelEditing,
    save,
  };
}
