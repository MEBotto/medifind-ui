import { useEffect, useState } from "react";
import { useAppDispatch } from "@/app/hooks";
import { useSessionOwner } from "./hooks/useSessionOwner";
import { mediaApi } from "./mediaApi";
import { privateMediaEndpoint } from "./mediaPaths";

export function usePrivateImage(path?: string | null) {
  const dispatch = useAppDispatch();
  const owner = useSessionOwner();
  const endpoint = privateMediaEndpoint(path);
  const key =
    endpoint && owner
      ? JSON.stringify([endpoint, owner.userId, owner.generation, owner.role])
      : null;
  const [loaded, setLoaded] = useState<{ key: string; url: string } | null>(
    null,
  );
  useEffect(() => {
    if (!key || !endpoint || !owner) return;
    let active = true;
    let url: string | undefined;
    const operation = dispatch(
      mediaApi.endpoints.readPrivateImage.initiate(
        {
          endpoint,
          owner,
          receive: (blob) => {
            if (!active) return;
            if (url) URL.revokeObjectURL(url);
            url = URL.createObjectURL(blob);
            setLoaded({ key, url });
          },
        },
        { track: false },
      ),
    );
    void operation.unwrap().catch(() => {});
    return () => {
      active = false;
      operation.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [dispatch, endpoint, owner, key]);
  return key && loaded?.key === key ? loaded.url : undefined;
}
