import { useEffect, useState } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { useProfileOwner } from '@/features/users/hooks/useMyProfile';
import { profileApi } from '@/features/users/profileApi';
import { privateMediaEndpoint } from './mediaPaths';

export function usePrivateImage(path?: string | null) {
  const dispatch = useAppDispatch();
  const owner = useProfileOwner();
  const userId = owner?.userId;
  const generation = owner?.generation;
  const role = owner?.role;
  const endpoint = privateMediaEndpoint(path);
  const key = endpoint && userId && generation !== undefined ? JSON.stringify([endpoint, userId, generation, role]) : null;
  const [loaded, setLoaded] = useState<{ key: string; url: string } | null>(null);

  useEffect(() => {
    if (!key || !endpoint || !userId || generation === undefined) return;
    let active = true;
    let url: string | undefined;
    const operation = dispatch(profileApi.endpoints.readPrivateImage.initiate({
      endpoint, owner: { userId, generation, role },
      receive: blob => {
        if (!active) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(blob);
        setLoaded({ key, url });
      },
    }, { track: false }));
    void operation.unwrap().catch(() => {});
    return () => {
      active = false;
      operation.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [dispatch, endpoint, userId, generation, role, key]);

  return key && loaded?.key === key ? loaded.url : undefined;
}
