import { useMyProfile } from "@/features/users/hooks/useMyProfile";

import { AccountHeader } from "@/features/users/components/account/AccountHeader";
import { AccountProfileCard } from "@/features/users/components/account/AccountProfileCard";
import { AccountInformationCard } from "@/features/users/components/account/AccountInformationCard";
import { AccountPrivacyNotice } from "@/features/users/components/account/AccountPrivacyNotice";
import { AccountSkeleton } from "@/features/users/components/account/AccountSkeleton";
import { AccountError } from "@/features/users/components/account/AccountError";
import { AccountSecurityCard } from "@/features/users/components/account/AccountSecurityCard";

export default function AccountPage() {
  const {
    profile,
    owner,

    isLoading,
    isFetching,
    isError,

    refetch,
  } = useMyProfile();

  return (
    <div className="w-full min-w-0 space-y-6 pb-8">
      <AccountHeader />

      {!profile && (isLoading || isFetching) ? (
        <AccountSkeleton />
      ) : !profile || !owner ? (
        <AccountError
          onRetry={() => {
            if (owner) void refetch();
          }}
          isRetrying={isFetching}
        />
      ) : (
        <>
          {isError && (
            <div
              role="alert"
              className="
                rounded-xl border border-amber-200
                bg-amber-50 p-4 text-sm text-amber-800

                dark:border-amber-900
                dark:bg-amber-950/30
                dark:text-amber-300
              "
            >
              No se pudo actualizar la información. Se muestran los últimos
              datos disponibles.
            </div>
          )}

          {/* Account layout */}

          <div
            key={`${owner.userId}:${owner.generation}`}
            className="
              flex w-full min-w-0
              flex-col items-start gap-6
              lg:flex-row
            "
          >
            {/* Profile sidebar */}

            <aside
              className="
                w-full shrink-0
                lg:w-75 xl:w-85
              "
            >
              <AccountProfileCard profile={profile} owner={owner} />
            </aside>

            {/* Account settings */}

            <div className="w-full min-w-0 flex-1 space-y-6">
              {/* Personal information */}

              <AccountInformationCard profile={profile} owner={owner} />

              {/* Account security */}

              <AccountSecurityCard owner={owner} />

              {/* Account preferences */}

              <AccountPrivacyNotice />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
