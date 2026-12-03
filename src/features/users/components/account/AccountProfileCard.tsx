import { UserRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { AccountAvatar } from "./AccountAvatar";

import { getRoleLabel } from "../../utils/getRoleLabel";

import type { MyProfile, ProfileOwner } from "../../types/profile.types";

interface AccountProfileCardProps {
  profile: MyProfile;
  owner: ProfileOwner;
}

export function AccountProfileCard({
  profile,
  owner,
}: AccountProfileCardProps) {
  const fullName = [profile.firstName, profile.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <Card
      className="
        w-full min-w-0 gap-0 overflow-hidden

        rounded-2xl border-slate-200
        bg-white py-0 shadow-sm

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Decorative cover */}

      <div
        className="
          relative isolate h-28 overflow-hidden

          border-b border-sky-200/60

          bg-linear-to-br
          from-sky-50 via-sky-100 to-cyan-100

          dark:border-sky-900/50
          dark:from-slate-900
          dark:via-sky-950
          dark:to-cyan-950/60
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-12 -top-24 size-56

            rounded-full bg-sky-300/40 blur-3xl

            dark:bg-sky-700/20
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -bottom-20 -left-12 size-48

            rounded-full bg-cyan-300/30 blur-3xl

            dark:bg-cyan-700/10
          "
        />

        <UserRound
          aria-hidden="true"
          className="
            absolute right-5 top-5
            size-7 text-brand-text opacity-60
          "
          strokeWidth={1.5}
        />
      </div>

      {/* Profile content */}

      <CardContent className="relative px-6 pb-6">
        <div className="-mt-14">
          <AccountAvatar profile={profile} owner={owner} />
        </div>

        <div className="mt-5 min-w-0 space-y-2 text-center">
          <h2 className="wrap-break-word text-xl font-semibold">
            {fullName || profile.username}
          </h2>

          {fullName && (
            <p className="text-sm text-muted-foreground">@{profile.username}</p>
          )}

          <div
            className="
              inline-flex items-center gap-1.5
              rounded-full bg-brand-soft

              px-3 py-1.5

              text-xs font-semibold text-brand-text
            "
          >
            <UserRound className="size-3.5" />

            {getRoleLabel(profile.role)}
          </div>
        </div>

        <div
          className="
            mt-6 border-t border-slate-100 pt-4

            text-center text-xs text-muted-foreground

            dark:border-slate-800
          "
        >
          Miembro de MediFind
        </div>
      </CardContent>
    </Card>
  );
}
