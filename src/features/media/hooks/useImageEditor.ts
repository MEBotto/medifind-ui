import { useEffect, useRef, useState } from "react";
import { IMAGE_PRESETS, type ImageCategory } from "../imagePresets";
import { clampPan, clampZoom } from "../cropGeometry";
import { exportCrop, type CropTransform } from "../utils/renderCrop";
const initial: CropTransform = { zoom: 1, panX: 0, panY: 0, rotation: 0 };
export function useImageEditor(
  category: ImageCategory,
  onSave: (file: Blob) => Promise<void>,
) {
  const preset = IMAGE_PRESETS[category];
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [transform, setTransform] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [decoding, setDecoding] = useState(false);
  const revision = useRef(0);
  const saving = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;

      revision.current = revision.current + 1;
    };
  }, []);
  async function choose(file?: File) {
    if (!file || saving.current) return;
    revision.current = revision.current + 1;

    const version = revision.current;
    setError("");
    setDecoding(false);
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      !file.size ||
      file.size > preset.maxBytes
    ) {
      setError(
        `Elegí una imagen JPEG, PNG o WebP de hasta ${preset.maxBytes / 1048576} MB.`,
      );
      return;
    }
    setDecoding(true);
    const url = URL.createObjectURL(file);
    try {
      const decoded = new Image();
      decoded.src = url;
      await decoded.decode();
      if (version !== revision.current) return;
      if (
        !decoded.naturalWidth ||
        !decoded.naturalHeight ||
        decoded.naturalWidth * decoded.naturalHeight > 24000000
      )
        throw new Error("Invalid dimensions");
      setImage(decoded);
      setTransform(initial);
    } catch {
      if (version === revision.current)
        setError("No se pudo abrir la imagen o supera los 24 megapíxeles.");
    } finally {
      URL.revokeObjectURL(url);
      if (version === revision.current) setDecoding(false);
    }
  }
  function zoom(value: number) {
    setTransform((t) => ({ ...t, zoom: clampZoom(value) }));
  }
  function pan(x: number, y: number) {
    setTransform((t) => ({ ...t, panX: clampPan(x), panY: clampPan(y) }));
  }
  function rotate(delta: number) {
    setTransform((t) => ({
      ...t,
      rotation: (t.rotation + delta + 360) % 360,
      panX: 0,
      panY: 0,
    }));
  }
  function reset() {
    setTransform(initial);
  }
  function clearImage() {
    if (saving.current) return;

    revision.current = revision.current + 1;

    setImage(null);
    setTransform(initial);
    setError("");
    setDecoding(false);
  }
  async function save() {
    if (!image || saving.current || decoding) return;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const blob = await exportCrop(image, preset, transform);
      if (!mounted.current) return;
      await onSave(blob);
      if (mounted.current) setImage(null);
    } catch {
      if (mounted.current)
        setError("No se pudo guardar la imagen. Volvé a intentarlo.");
    } finally {
      saving.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return {
    preset,
    image,
    transform,

    error,
    busy,
    decoding,

    choose,
    clearImage,

    zoom,
    pan,
    rotate,
    reset,

    save,
  };
}
