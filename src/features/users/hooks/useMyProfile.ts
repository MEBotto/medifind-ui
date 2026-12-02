import { skipToken } from '@reduxjs/toolkit/query';
import { useAppSelector } from '@/app/hooks';
import { useGetMyProfileQuery, type ProfileOwner } from '../profileApi';

export function useProfileOwner(): ProfileOwner | null {
  const user = useAppSelector(state => state.auth.session?.user);
  const generation = useAppSelector(state => state.auth.generation);
  return user ? { userId: user.id, generation, ...(user.role ? { role: user.role } : {}) } : null;
}
export function useMyProfile() {
  const owner = useProfileOwner();
  const query = useGetMyProfileQuery(owner ?? skipToken);
  return { ...query, owner, profile: query.currentData };
}
