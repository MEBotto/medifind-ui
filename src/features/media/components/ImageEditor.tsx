import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { IMAGE_PRESETS, type ImageCategory } from '../imagePresets';
import { imageRect } from '../cropGeometry';

export function ImageEditor({ category, onSave, disabled = false }: {
  category: ImageCategory; onSave: (file: Blob) => Promise<void>; disabled?: boolean;
}) {
  const preset = IMAGE_PRESETS[category];
  const inputId = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const revision = useRef(0);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => () => { revision.current++; }, []);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !image) return;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, preset.width, preset.height);
    const rect = imageRect(image.naturalWidth, image.naturalHeight, preset.width, preset.height, preset.fit, zoom, panX, panY);
    ctx.drawImage(image, rect.x, rect.y, rect.width, rect.height);
  }, [image, preset, zoom, panX, panY]);

  async function choose(file?: File) {
    if (!file) return;
    const current = ++revision.current;
    setError(''); setImage(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size || file.size > preset.maxBytes) {
      setError('Elegí una imagen JPEG, PNG o WebP de hasta ' + preset.maxBytes / 1048576 + ' MB.'); return;
    }
    const url = URL.createObjectURL(file);
    try {
      const decoded = new Image();
      decoded.src = url;
      await decoded.decode();
      if (current !== revision.current) return;
      if (!decoded.naturalWidth || !decoded.naturalHeight || decoded.naturalWidth * decoded.naturalHeight > 24000000) throw new Error('Invalid dimensions');
      setZoom(1); setPanX(0); setPanY(0); setImage(decoded);
    } catch {
      if (current === revision.current) setError('No se pudo abrir la imagen o supera los 24 megapíxeles.');
    } finally { URL.revokeObjectURL(url); }
  }

  async function save() {
    const surface = canvas.current;
    if (!surface || !image || disabled || busy) return;
    setBusy(true); setError('');
    try {
      const blob = await new Promise<Blob | null>(resolve => surface.toBlob(resolve, 'image/webp', 0.9));
      if (!blob || !['image/webp', 'image/png', 'image/jpeg'].includes(blob.type) || blob.size > preset.maxBytes) throw new Error('Invalid export');
      await onSave(blob);
      setImage(null);
    } catch { setError('No se pudo guardar la imagen. Podés volver a intentarlo.'); }
    finally { setBusy(false); }
  }

  const blocked = busy || disabled;
  return <div className="space-y-3">
    <label htmlFor={inputId} className="block text-sm font-medium">Seleccionar imagen</label>
    <input id={inputId} type="file" accept="image/jpeg,image/png,image/webp" disabled={blocked}
      onChange={event => { void choose(event.currentTarget.files?.[0]); event.currentTarget.value = ''; }}
      className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2" />
    <p className="text-xs text-muted-foreground">{preset.width} × {preset.height} px · Máximo {preset.maxBytes / 1048576} MB</p>
    {image && <>
      <canvas ref={canvas} width={preset.width} height={preset.height} aria-label="Previsualización de recorte"
        className="mx-auto max-h-64 max-w-full rounded-lg border object-contain" />
      <label className="block text-sm">Zoom <input aria-label="Zoom" className="w-full" type="range" min={1} max={3} step={0.05} value={zoom} disabled={blocked} onChange={e => setZoom(Number(e.target.value))} /></label>
      <label className="block text-sm">Posición horizontal <input className="w-full" type="range" min={-1} max={1} step={0.05} value={panX} disabled={blocked} onChange={e => setPanX(Number(e.target.value))} /></label>
      <label className="block text-sm">Posición vertical <input className="w-full" type="range" min={-1} max={1} step={0.05} value={panY} disabled={blocked} onChange={e => setPanY(Number(e.target.value))} /></label>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={blocked} onClick={() => void save()}>{busy ? 'Guardando…' : 'Guardar imagen'}</Button>
        <Button type="button" variant="outline" disabled={blocked} onClick={() => { revision.current++; setImage(null); }}>Cancelar recorte</Button>
        <Button type="button" variant="ghost" disabled={blocked} onClick={() => { setZoom(1); setPanX(0); setPanY(0); }}>Restablecer</Button>
      </div>
    </>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}
