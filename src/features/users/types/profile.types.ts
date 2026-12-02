import type { AuthUser } from "@/features/auth/authSlice";
import type { RequestSessionOwner } from "@/services/baseApi";

export type ProfileOwner = RequestSessionOwner & { generation: number };
export interface MyProfile extends AuthUser {
  pharmacyId: string | null;
  permissions: string[];
}
export interface AvatarData {
  avatarId: string | null;
  avatarUrl: string | null;
}
export interface UpdateAvatarInput {
  owner: ProfileOwner;
  file?: Blob;
}
export interface ProfileResponse<T> {
  data: T;
}

// Proposed UI contract, not yet part of GET /auth/me.
export interface PersonalDetails {
  username: string;
  firstName: string;
  lastName: string;
  dni: string;
  phone: string;
}
