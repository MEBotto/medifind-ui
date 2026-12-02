import { Camera, Trash2, LoaderCircle } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { ImageEditorDialog } from "@/features/media/components/ImageEditorDialog";

import { usePrivateImage } from "@/features/media/usePrivateImage";

import { useAccountAvatar } from "@/features/users/hooks/useAccountAvatar";

import type {
  MyProfile,
  ProfileOwner,
} from "@/features/users/types/profile.types";

interface AccountAvatarProps {
  profile: MyProfile;
  owner: ProfileOwner;
}

export function AccountAvatar({ profile, owner }: AccountAvatarProps) {
  const avatar = useAccountAvatar(owner);

  const src = usePrivateImage(profile.avatarUrl);

  const initials = profile.username.trim().slice(0, 2).toUpperCase() || "U";

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Avatar */}

      <Avatar
        className="
          size-28 shrink-0

          border-[5px] border-white
          bg-white shadow-md

          ring-2 ring-sky-200/70

          dark:border-slate-900
          dark:bg-slate-900
          dark:ring-sky-800/60
        "
      >
        {src && (
          <AvatarImage
            key={src}
            src={src}
            alt="Foto de perfil"
            className="object-cover"
          />
        )}

        <AvatarFallback
          className="
            bg-linear-to-br
            from-sky-100 to-cyan-100

            text-3xl font-bold text-brand-text

            dark:from-sky-950
            dark:to-cyan-950
          "
        >
          {initials}
        </AvatarFallback>
      </Avatar>

      {/* Avatar actions */}

      <div className="flex w-full flex-wrap justify-center gap-2">
        <Button
          type="button"
          disabled={avatar.isLoading}
          onClick={() => avatar.setOpen(true)}
          className="
            h-10 flex-1 cursor-pointer gap-2

            rounded-xl bg-brand px-4
            text-brand-foreground shadow-sm

            hover:bg-brand-hover

            transition-all duration-200
            active:scale-[0.98]

            motion-reduce:transition-none
          "
        >
          {avatar.isLoading ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Camera className="size-4" />
          )}

          {profile.avatarId ? "Cambiar foto" : "Agregar foto"}
        </Button>

        {profile.avatarId && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={avatar.isLoading}
                aria-label="Eliminar foto"
                title="Eliminar foto"
                className="
                  size-10 shrink-0 cursor-pointer
                  rounded-xl

                  border-slate-200 bg-white
                  text-muted-foreground

                  hover:border-red-200
                  hover:bg-red-50
                  hover:text-red-600

                  dark:border-slate-700
                  dark:bg-slate-800
                  dark:hover:bg-red-950/40
                  dark:hover:text-red-400
                "
              >
                <Trash2 className="size-4" />
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  ¿Eliminar la foto de perfil?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  Se eliminará tu foto actual y se volverán a mostrar tus
                  iniciales.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>

                <AlertDialogAction
                  onClick={() => void avatar.remove()}
                  className="
                    bg-red-600 text-white
                    hover:bg-red-700
                  "
                >
                  Eliminar foto
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Image editor */}

      <ImageEditorDialog
        open={avatar.open}
        onOpenChange={avatar.setOpen}
        category="avatar"
        title="Editar foto de perfil"
        onSave={avatar.save}
        disabled={avatar.isLoading}
      />
    </div>
  );
}
