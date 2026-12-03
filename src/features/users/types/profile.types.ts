import type { AuthUser } from "@/features/auth/authSlice";

import type { RequestSessionOwner } from "@/services/baseApi";

export type ProfileOwner = RequestSessionOwner & {
  generation: number;
};

// Authenticated profile

export interface MyProfile extends AuthUser {
  pharmacyId: string | null;
  permissions: string[];

  firstName: string | null;
  lastName: string | null;
  dni: string | null;
  phone: string | null;
}

// Personal details form

export interface PersonalDetails {
  username: string;
  firstName: string;
  lastName: string;
  dni: string;
  phone: string;
}

// PATCH payload

export interface UpdatePersonalDetails {
  username?: string;
  firstName?: string;
  lastName?: string;
  dni?: string | null;
  phone?: string | null;
}

export interface UpdateMyProfileInput {
  owner: ProfileOwner;
  data: UpdatePersonalDetails;
}

// Avatar

export interface AvatarData {
  avatarId: string | null;
  avatarUrl: string | null;
}

export interface UpdateAvatarInput {
  owner: ProfileOwner;
  file?: Blob;
}

// API response

export interface ProfileResponse<T> {
  data: T;
}
