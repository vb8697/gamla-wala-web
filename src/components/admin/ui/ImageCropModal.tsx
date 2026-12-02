'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Crop, FlipHorizontal, RotateCw, RotateCcw, X, ZoomIn, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/admin/ui/Modal';

export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Handle = 'move' | 'nw' | 'ne' | 'sw' | 'se';

const ASPECT_OPTIONS: { id: string; label: string; ratio: number | null }[] = [
  { id: '1:1', label: '1:1 Square', ratio: 1 },
  { id: '4:5', label: '4:5 Portrait', ratio: 4 / 5 },
  { id: '4:3', label: '4:3 Landscape', ratio: 4 / 3 },
  { id: 'free', label: 'Free', ratio: null },
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function computeInitialCrop(W: number, H: number, ratio: number | null, center?: { x: number; y: number }): CropRect {
  if (!W || !H) return { x: 0, y: 0, w: 0, h: 0 };
  if (ratio === null) {
    return { x: 0, y: 0, w: W, h: H };
  }
  let w: number;
  let h: number;
  if (W / H > ratio) {
    h = H;
    w = h * ratio;
  } else {
    w = W;
    h = w / ratio;
  }
  const cx = center ? center.x : W / 2;
  const cy = center ? center.y : H / 2;
  return {
    x: clamp(cx - w / 2, 0, W - w),
    y: clamp(cy - h / 2, 0, H - h),
    w,
    h,
  };
}

function loadCorsImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load image for editing. If this is an external URL, download and upload the file to crop.'));
    img.src = src;
  });
}

async function transformImage(src: string, mode: 'rotate-cw' | 'flip-h'): Promise<string> {
  const img = await loadCorsImage(src);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;

  if (mode === 'rotate-cw') {
    canvas.width = img.naturalHeight;
    canvas.height = img.naturalWidth;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  } else {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
  }
  return canvas.toDataURL('image/jpeg', 0.92);
}

async function exportCroppedImage(src: string, crop: CropRect): Promise<string> {
  const img = await loadCorsImage(src);
  const MAX = 1200;
  let outW = Math.max(1, Math.round(crop.w));
  let outH = Math.max(1, Math.round(crop.h));
  if (outW > MAX || outH > MAX) {
    if (outW >= outH) {
      outH = Math.max(1, Math.round((outH * MAX) / outW));
      outW = MAX;
    } else {
      outW = Math.max(1, Math.round((outW * MAX) / outH));
      outH = MAX;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    Math.round(crop.x),
    Math.round(crop.y),
    Math.max(1, Math.round(crop.w)),
    Math.max(1, Math.round(crop.h)),
    0,
    0,
    outW,
    outH
  );
  return canvas.toDataURL('image/jpeg', 0.88);
}

export function ImageCropModal({
  open,
  src,
  queueLabel,
  allowSkip = false,
  onConfirm,
  onSkip,
  onCancel,
}: {
  open: boolean;
  src: string | null;
  queueLabel?: string;
  allowSkip?: boolean;
  onConfirm: (croppedDataUrl: string) => void;
  onSkip?: () => void;
  onCancel: () => void;
}) {
  const [workingSrc, setWorkingSrc] = useState<string>('');
  const [natural, setNatural] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [display, setDisplay] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [aspectId, setAspectId] = useState<string>('1:1');
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 0, h: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const imgRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<{
    handle: Handle;
    startX: number;
    startY: number;
    startCrop: CropRect;
  } | null>(null);

  const ratio = ASPECT_OPTIONS.find((a) => a.id === aspectId)?.ratio ?? null;

  useEffect(() => {
    if (open && src) {
      setWorkingSrc(src);
      setNatural({ w: 0, h: 0 });
      setAspectId('1:1');
      setError('');
    }
  }, [open, src]);

  const syncDisplaySize = useCallback(() => {
    const el = imgRef.current;
    if (!el) return;
    setDisplay({ w: el.clientWidth, h: el.clientHeight });
  }, []);

  useEffect(() => {
    if (!open || !imgRef.current) return;
    const el = imgRef.current;
    const ro = new ResizeObserver(() => syncDisplaySize());
    ro.observe(el);
    window.addEventListener('resize', syncDisplaySize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncDisplaySize);
    };
  }, [open, workingSrc, syncDisplaySize]);

  const handleImageLoad = () => {
    const el = imgRef.current;
    if (!el) return;
    const nw = el.naturalWidth;
    const nh = el.naturalHeight;
    setNatural({ w: nw, h: nh });
    setDisplay({ w: el.clientWidth, h: el.clientHeight });
    setCrop(computeInitialCrop(nw, nh, ratio));
  };

  const changeAspect = (newId: string) => {
    setAspectId(newId);
    const nextRatio = ASPECT_OPTIONS.find((a) => a.id === newId)?.ratio ?? null;
    if (!natural.w || !natural.h) return;
    const cx = crop.x + crop.w / 2;
    const cy = crop.y + crop.h / 2;
    setCrop(computeInitialCrop(natural.w, natural.h, nextRatio, { x: cx, y: cy }));
  };

  const scale = natural.w && display.w ? display.w / natural.w : 1;
  const maxFit = computeInitialCrop(natural.w, natural.h, ratio);
  const currentZoom = crop.w > 0 && maxFit.w > 0 ? clamp(maxFit.w / crop.w, 1, 4) : 1;

  const handleZoomChange = (nextZoom: number) => {
    if (!natural.w || !natural.h || !maxFit.w || !maxFit.h) return;
    const z = clamp(nextZoom, 1, 4);
    const nw = maxFit.w / z;
    const nh = maxFit.h / z;
    const cx = crop.x + crop.w / 2;
    const cy = crop.y + crop.h / 2;
    setCrop({
      x: clamp(cx - nw / 2, 0, natural.w - nw),
      y: clamp(cy - nh / 2, 0, natural.h - nh),
      w: nw,
      h: nh,
    });
  };

  const onPointerDown = (handle: Handle, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || !natural.w || !natural.h || !scale) return;

    const dx = (e.clientX - d.startX) / scale;
    const dy = (e.clientY - d.startY) / scale;
    const { startCrop, handle } = d;
    const W = natural.w;
    const H = natural.h;

    if (handle === 'move') {
      setCrop({
        ...startCrop,
        x: clamp(startCrop.x + dx, 0, W - startCrop.w),
        y: clamp(startCrop.y + dy, 0, H - startCrop.h),
      });
      return;
    }

    const isLeft = handle === 'nw' || handle === 'sw';
    const isTop = handle === 'nw' || handle === 'ne';
    const ax = isLeft ? startCrop.x + startCrop.w : startCrop.x;
    const ay = isTop ? startCrop.y + startCrop.h : startCrop.y;
    const maxW = isLeft ? ax : W - ax;
    const maxH = isTop ? ay : H - ay;
    const minSide = Math.max(40, Math.min(W, H) * 0.1);

    let nw = isLeft ? startCrop.w - dx : startCrop.w + dx;
    let nh = isTop ? startCrop.h - dy : startCrop.h + dy;

    if (ratio !== null) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        nh = nw / ratio;
      } else {
        nw = nh * ratio;
      }
      const allowedMaxW = Math.min(maxW, maxH * ratio);
      const allowedMinW = Math.min(allowedMaxW, Math.max(minSide, minSide * ratio));
      nw = clamp(nw, allowedMinW, allowedMaxW);
      nh = nw / ratio;
    } else {
      nw = clamp(nw, Math.min(minSide, maxW), maxW);
      nh = clamp(nh, Math.min(minSide, maxH), maxH);
    }

    setCrop({
      x: isLeft ? ax - nw : ax,
      y: isTop ? ay - nh : ay,
      w: nw,
      h: nh,
    });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const handleTransform = async (mode: 'rotate-cw' | 'flip-h') => {
    if (!workingSrc || busy) return;
    setBusy(true);
    setError('');
    try {
      const next = await transformImage(workingSrc, mode);
      setWorkingSrc(next);
    } catch (e: any) {
      setError(e?.message || 'Unable to transform image');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = () => {
    if (!src) return;
    setError('');
    if (workingSrc !== src) {
      setWorkingSrc(src);
    } else if (natural.w && natural.h) {
      setCrop(computeInitialCrop(natural.w, natural.h, ratio));
    }
  };

  const handleApply = async () => {
    if (!workingSrc || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await exportCroppedImage(workingSrc, crop);
      onConfirm(result);
    } catch (e: any) {
      setError(e?.message || 'Unable to crop image');
    } finally {
      setBusy(false);
    }
  };

  const boxLeft = crop.x * scale;
  const boxTop = crop.y * scale;
  const boxWidth = crop.w * scale;
  const boxHeight = crop.h * scale;

  return (
    <Modal open={open} onClose={onCancel} maxWidth="max-w-2xl">
      <div className="flex flex-col overflow-hidden rounded-2xl bg-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Crop className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-[15px] font-semibold leading-tight text-ink-900">
                Crop &amp; Frame Photo
                {queueLabel && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">{queueLabel}</span>}
              </h3>
              <p className="text-[11.5px] text-ink-500">Drag box to move · drag corners to resize</p>
            </div>
          </div>
          <button type="button" onClick={onCancel} className="icon-btn" aria-label="Close crop dialog">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Aspect ratio & quick tools */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/60 px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => changeAspect(opt.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  aspectId === opt.id
                    ? 'bg-brand-800 text-white shadow-sm'
                    : 'bg-white text-ink-600 ring-1 ring-line hover:text-ink-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleTransform('rotate-cw')}
              disabled={busy}
              className="btn btn-sm btn-secondary"
              title="Rotate 90° clockwise"
            >
              <RotateCw className="h-3.5 w-3.5" /> Rotate
            </button>
            <button
              type="button"
              onClick={() => handleTransform('flip-h')}
              disabled={busy}
              className="btn btn-sm btn-secondary"
              title="Flip horizontally"
            >
              <FlipHorizontal className="h-3.5 w-3.5" /> Flip
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={busy}
              className="btn btn-sm btn-ghost"
              title="Reset crop"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Crop Canvas Stage */}
        <div className="relative flex min-h-[280px] max-h-[58vh] items-center justify-center overflow-hidden bg-brand-950/95 p-5 select-none">
          {workingSrc && (
            <div className="relative inline-block leading-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src={workingSrc}
                alt="Crop preview"
                crossOrigin={!workingSrc.startsWith('data:') ? 'anonymous' : undefined}
                onLoad={handleImageLoad}
                draggable={false}
                className="block max-h-[50vh] max-w-full object-contain"
              />

              {display.w > 0 && boxWidth > 0 && (
                <div
                  className="absolute inset-0 touch-none"
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                >
                  {/* Crop Box with outside dim overlay via box-shadow */}
                  <div
                    onPointerDown={(e) => onPointerDown('move', e)}
                    style={{
                      left: boxLeft,
                      top: boxTop,
                      width: boxWidth,
                      height: boxHeight,
                      boxShadow: '0 0 0 9999px rgba(8, 32, 26, 0.65)',
                    }}
                    className="absolute cursor-move border-2 border-white"
                  >
                    {/* Rule of thirds grid */}
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                      <span className="border-b border-r border-white/25" />
                      <span className="border-b border-r border-white/25" />
                      <span className="border-b border-white/25" />
                      <span className="border-b border-r border-white/25" />
                      <span className="border-b border-r border-white/25" />
                      <span className="border-b border-white/25" />
                      <span className="border-r border-white/25" />
                      <span className="border-r border-white/25" />
                      <span />
                    </div>

                    {/* 4 Corner Resize Handles */}
                    <span
                      onPointerDown={(e) => onPointerDown('nw', e)}
                      className="absolute -left-1.5 -top-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-sm border border-brand-900 bg-white shadow"
                    />
                    <span
                      onPointerDown={(e) => onPointerDown('ne', e)}
                      className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 cursor-nesw-resize rounded-sm border border-brand-900 bg-white shadow"
                    />
                    <span
                      onPointerDown={(e) => onPointerDown('sw', e)}
                      className="absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 cursor-nesw-resize rounded-sm border border-brand-900 bg-white shadow"
                    />
                    <span
                      onPointerDown={(e) => onPointerDown('se', e)}
                      className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-sm border border-brand-900 bg-white shadow"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Zoom + Dimensions bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-canvas/60 px-5 py-2.5">
          <div className="flex flex-1 items-center gap-2.5 min-w-[180px] max-w-xs">
            <ZoomIn className="h-4 w-4 text-ink-500 flex-shrink-0" />
            <input
              type="range"
              min={1}
              max={4}
              step={0.05}
              value={currentZoom}
              onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
              className="w-full accent-brand-700 cursor-pointer"
              aria-label="Zoom crop area"
            />
            <span className="w-11 text-right text-xs font-semibold text-ink-600">{currentZoom.toFixed(1)}×</span>
          </div>
          {crop.w > 0 && (
            <span className="font-mono text-[11px] text-ink-500">
              {Math.round(crop.w)} × {Math.round(crop.h)} px
            </span>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 border-t border-rose-200 bg-rose-50 px-5 py-2.5 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3.5">
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
          <div className="flex items-center gap-2">
            {allowSkip && onSkip && (
              <button type="button" onClick={onSkip} disabled={busy} className="btn btn-ghost">
                Skip crop
              </button>
            )}
            <button type="button" onClick={handleApply} disabled={busy || !natural.w} className="btn btn-primary">
              <Check className="h-4 w-4" />
              {busy ? 'Cropping…' : 'Apply crop'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
