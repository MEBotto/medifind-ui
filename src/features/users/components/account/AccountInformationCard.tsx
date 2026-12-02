import { useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  ContactRound,
  Pencil,
  IdCard,
  Phone,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AccountInformationItem } from "./AccountInformationItem";
import { AccountInformationForm } from "./AccountInformationForm";
import { getRoleLabel } from "../../utils/getRoleLabel";
import type { MyProfile, PersonalDetails } from "../../types/profile.types";
interface Props {
  profile: MyProfile;
  // Only supplied when the backend provides the real personal-data contract.
  details?: PersonalDetails;
  onSaveDetails?: (data: PersonalDetails) => Promise<void>;
}
export function AccountInformationCard({
  profile,
  details,
  onSaveDetails,
}: Props) {
  const [editing, setEditing] = useState(false);
  const canEdit = Boolean(details && onSaveDetails);
  return (
    <Card className="min-w-0 gap-0 rounded-2xl border-slate-200 bg-white py-0 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-6 dark:border-slate-800">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-text">
            <ContactRound className="size-6" strokeWidth={1.7} />
          </div>
          <div className="min-w-0 space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100">
              Información personal
            </h2>
            <p className="text-sm text-muted-foreground">
              Datos asociados a tu cuenta.
            </p>
          </div>
        </div>
        {canEdit && !editing && (
          <Button
            type="button"
            variant="outline"
            className="rounded-xl text-brand-text"
            onClick={() => setEditing(true)}
          >
            <Pencil className="size-4" /> Editar
          </Button>
        )}
      </div>
      <CardContent className="p-5 sm:p-6">
        {editing && details && onSaveDetails ? (
          <AccountInformationForm
            initialValues={details}
            onCancel={() => setEditing(false)}
            onSave={async (values) => {
              await onSaveDetails(values);
              setEditing(false);
            }}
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
            {details && (
              <>
                <AccountInformationItem
                  icon={UserRound}
                  label="Nombre"
                  value={details.firstName}
                />
                <AccountInformationItem
                  icon={UserRound}
                  label="Apellido"
                  value={details.lastName}
                />
                <AccountInformationItem
                  icon={IdCard}
                  label="DNI"
                  value={details.dni}
                />
                <AccountInformationItem
                  icon={Phone}
                  label="Teléfono"
                  value={details.phone}
                />
              </>
            )}
          </dl>
        )}
      </CardContent>
    </Card>
  );
}
