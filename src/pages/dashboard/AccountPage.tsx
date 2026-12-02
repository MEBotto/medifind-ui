import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AccountAvatar } from '@/features/users/components/AccountAvatar';
import { useMyProfile } from '@/features/users/hooks/useMyProfile';

const roles: Record<string, string> = { ADMIN: 'Administrador', PHARMACIST: 'Farmacéutico', CUSTOMER: 'Cliente' };

export default function AccountPage() {
  const { profile, owner, isLoading, isError, refetch } = useMyProfile();
  return <div className="space-y-6">
    <header>
      <h1 className="text-3xl font-bold text-foreground">Mi cuenta</h1>
      <p className="text-muted-foreground">Consultá tu información y personalizá tu foto de perfil.</p>
    </header>
    {isLoading && !profile ? <Skeleton className="h-64 rounded-xl" /> :
      !profile || !owner ? <Card><CardContent className="space-y-3 p-6">
        <p role="alert">No pudimos cargar tu cuenta.</p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>Reintentar</Button>
      </CardContent></Card> :
      <div className="grid gap-6 lg:grid-cols-3" key={owner.userId + ':' + owner.generation}>
        <Card>
          <CardContent className="space-y-4 p-6 text-center">
            <AccountAvatar profile={profile} owner={owner} />
            <div><h2 className="break-all text-xl font-semibold">{profile.username}</h2>
              <Badge variant="secondary" className="mt-2">{roles[profile.role ?? ''] ?? 'Usuario'}</Badge></div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Información personal</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            {isError && <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">No se pudo actualizar la información. <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>Reintentar</Button></div>}
            <dl className="grid gap-5 sm:grid-cols-2">
              <div><dt className="text-sm text-muted-foreground">Nombre de usuario</dt><dd className="break-all font-medium">{profile.username}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Correo electrónico</dt><dd className="break-all font-medium">{profile.email || 'No informado'}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Tipo de cuenta</dt><dd className="font-medium">{roles[profile.role ?? ''] ?? 'Usuario'}</dd></div>
            </dl>
          </CardContent>
        </Card>
      </div>}
  </div>;
}
