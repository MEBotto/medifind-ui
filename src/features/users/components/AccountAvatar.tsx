import { useState } from 'react';
import { toast } from 'sonner';
import { Camera, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ImageEditor } from '@/features/media/components/ImageEditor';
import { usePrivateImage } from '@/features/media/usePrivateImage';
import { useSetMyAvatarMutation, type MyProfile, type ProfileOwner } from '../profileApi';

export function AccountAvatar({ profile, owner }: { profile: MyProfile; owner: ProfileOwner }) {
  const [open, setOpen] = useState(false);
  const [setAvatar, { isLoading }] = useSetMyAvatarMutation();
  const src = usePrivateImage(profile.avatarUrl);
  async function save(file: Blob) {
    await setAvatar({ owner, file }).unwrap();
    toast.success('Foto de perfil actualizada');
    setOpen(false);
  }
  async function remove() {
    try {
      await setAvatar({ owner }).unwrap();
      toast.success('Foto de perfil eliminada');
    } catch { toast.error('No se pudo eliminar la foto de perfil'); }
  }
  return <div className="flex flex-col items-center gap-4">
    <Avatar className="size-28 ring-4 ring-brand/20">
      {src && <AvatarImage key={src} src={src} alt="Foto de perfil" />}
      <AvatarFallback className="bg-brand-soft text-3xl font-semibold text-brand-text">{profile.username.trim().slice(0, 2).toUpperCase() || 'U'}</AvatarFallback>
    </Avatar>
    <div className="flex flex-wrap justify-center gap-2">
      <Button type="button" variant="outline" disabled={isLoading} onClick={() => setOpen(true)}>
        <Camera className="size-4" /> {profile.avatarId ? 'Cambiar foto' : 'Agregar foto'}
      </Button>
      {profile.avatarId && <AlertDialog>
        <AlertDialogTrigger asChild><Button type="button" variant="outline" disabled={isLoading}><Trash2 className="size-4" /> Eliminar foto</Button></AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>¿Eliminar la foto de perfil?</AlertDialogTitle><AlertDialogDescription>Se volverán a mostrar tus iniciales.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => void remove()}>Eliminar foto</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>}
    </div>
    <Dialog open={open} onOpenChange={value => { if (!isLoading) setOpen(value); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto" showCloseButton={!isLoading}>
        <DialogHeader><DialogTitle>Foto de perfil</DialogTitle><DialogDescription>Elegí una imagen y ajustá el encuadre antes de guardarla.</DialogDescription></DialogHeader>
        <ImageEditor category="avatar" onSave={save} disabled={isLoading} />
      </DialogContent>
    </Dialog>
  </div>;
}
