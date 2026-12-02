import { skipToken } from "@reduxjs/toolkit/query";
import { useSessionOwner } from "@/features/media/hooks/useSessionOwner";
import { useGetMyProfileQuery } from "../profileApi";
export const useProfileOwner = useSessionOwner;
export function useMyProfile() {
  const owner = useProfileOwner();
  const query = useGetMyProfileQuery(owner ?? skipToken);
  return { ...query, owner, profile: query.currentData };
}
