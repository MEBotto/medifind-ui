import {
  UserRound,
  Mail,
  ShieldCheck,
  ContactRound,
  Pencil,
  IdCard,
  Phone,
  AtSign,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { AccountInformationItem } from "./AccountInformationItem";

import { AccountInformationForm } from "./AccountInformationForm";

import { useAccountInformation } from "@/features/users/hooks/useAccountInformation";

import { getPersonalDetails } from "@/features/users/utils/profile.utils";

import { getRoleLabel } from "@/features/users/utils/getRoleLabel";

import type {
  MyProfile,
  ProfileOwner,
} from "@/features/users/types/profile.types";

interface AccountInformationCardProps {
  profile: MyProfile;
  owner: ProfileOwner;
}

export function AccountInformationCard({
  profile,
  owner,
}: AccountInformationCardProps) {
  const information = useAccountInformation(owner);

  return (
    <Card
      className="
        w-full min-w-0 gap-0

        rounded-2xl border-slate-200
        bg-white py-0 shadow-sm

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Section header */}

      <div
        className="
          flex flex-wrap items-center
          justify-between gap-4

          border-b border-slate-100
          p-5 sm:p-6

          dark:border-slate-800
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex size-12 shrink-0
              items-center justify-center

              rounded-2xl bg-brand-soft
              text-brand-text
            "
          >
            <ContactRound className="size-6" strokeWidth={1.7} />
          </div>

          <div className="min-w-0 space-y-1">
            <h2
              className="
                text-lg font-semibold
                tracking-tight text-slate-900

                sm:text-xl

                dark:text-slate-100
              "
            >
              Información personal
            </h2>

            <p className="text-sm text-muted-foreground">
              Administrá los datos asociados a tu cuenta.
            </p>
          </div>
        </div>

        {!information.editing && (
          <Button
            type="button"
            variant="outline"
            disabled={information.isLoading}
            onClick={information.startEditing}
            className="
              h-10 cursor-pointer gap-2

              rounded-xl border-sky-200
              bg-sky-50/50 px-4
              text-brand-text

              hover:border-sky-300
              hover:bg-brand-soft
              hover:text-brand-text

              dark:border-sky-900
              dark:bg-sky-950/20
            "
          >
            <Pencil className="size-4" />
            Editar
          </Button>
        )}
      </div>

      {/* Card content */}

      <CardContent className="p-5 sm:p-6">
        {information.editing ? (
          <AccountInformationForm
            initialValues={getPersonalDetails(profile)}
            onSave={information.save}
            onCancel={information.cancelEditing}
          />
        ) : (
          <dl
            className="
              grid min-w-0 gap-4

              grid-cols-1
              sm:grid-cols-2
              2xl:grid-cols-3
            "
          >
            <AccountInformationItem
              icon={UserRound}
              label="Nombre"
              value={profile.firstName}
            />

            <AccountInformationItem
              icon={UserRound}
              label="Apellido"
              value={profile.lastName}
            />

            <AccountInformationItem
              icon={IdCard}
              label="DNI"
              value={profile.dni}
            />

            <AccountInformationItem
              icon={Phone}
              label="Teléfono"
              value={profile.phone}
            />

            <AccountInformationItem
              icon={AtSign}
              label="Nombre de usuario"
              value={profile.username}
            />

            <AccountInformationItem
              icon={Mail}
              label="Correo electrónico"
              value={profile.email}
            />

            <AccountInformationItem
              icon={ShieldCheck}
              label="Tipo de cuenta"
              value={getRoleLabel(profile.role)}
            />
          </dl>
        )}
      </CardContent>
    </Card>
  );
}
