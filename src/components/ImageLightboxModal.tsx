'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { DEFAULT_PLANT_IMAGE } from '@/lib/images';

export interface LightboxImageItem {
  url: string;
  alt?: string | null;
}

interface ImageLightboxModalProps {
  images: LightboxImageItem[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

const ZOOM_LEVELS = [1, 1.75, 2.5];

export function ImageLightboxModal({
  images,
  initialIndex = 0,
  isOpen,
  onClose,
  title,
}: ImageLightboxModalProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [brokenUrls, setBrokenUrls] = useState<Record<number, boolean>>({});

  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number; moved: boolean } | null>(null);

  const resetZoom = useCallback(() => {
    setZoomIndex(0);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (isOpen) {
      setActiveIndex(initialIndex);
      resetZoom();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, initialIndex, resetZoom]);

  const handlePrev = useCallback(() => {
    if (images.length <= 1) return;
    resetZoom();
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length, resetZoom]);

  const handleNext = useCallback(() => {
    if (images.length <= 1) return;
    resetZoom();
    setActiveIndex((prev) => (prev + 1) % images.length);
  }, [images.length, resetZoom]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === '+' || e.key === '=') {
        setZoomIndex((z) => Math.min(ZOOM_LEVELS.length - 1, z + 1));
      }
      if (e.key === '-') {
        setZoomIndex((z) => {
          const next = Math.max(0, z - 1);
          if (next === 0) setPan({ x: 0, y: 0 });
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext]);

  if (!isOpen || images.length === 0) return null;

  const currentItem = images[activeIndex] || images[0];
  const currentSrc = brokenUrls[activeIndex] ? DEFAULT_PLANT_IMAGE : currentItem.url;
  const zoomScale = ZOOM_LEVELS[zoomIndex] || 1;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoomIndex === 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragStartRef.current.moved = true;
    }
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handlePointerUp = () => {
    const moved = dragStartRef.current?.moved;
    setIsDragging(false);
    dragStartRef.current = null;
    if (!moved) {
      const nextZoom = (zoomIndex + 1) % ZOOM_LEVELS.length;
      setZoomIndex(nextZoom);
      if (nextZoom === 0) setPan({ x: 0, y: 0 });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-forest-950/95 backdrop-blur-md flex flex-col animate-in fade-in duration-200 select-none"
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} image viewer` : 'Product image viewer'}
      onClick={onClose}
    >
      {/* Top Toolbar */}
      <div
        className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 text-cream-50 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          {title && (
            <p className="font-heading font-medium text-sm sm:text-base text-white truncate">
              {title}
            </p>
          )}
          <p className="text-[11px] text-sage-300">
            Photo {activeIndex + 1} of {images.length} · {Math.round(zoomScale * 100)}%
            {zoomIndex > 0 ? ' · Drag to pan' : ' · Click photo to zoom'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setZoomIndex((z) => {
                const next = Math.max(0, z - 1);
                if (next === 0) setPan({ x: 0, y: 0 });
                return next;
              })
            }
            disabled={zoomIndex === 0}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-35 transition-colors"
            aria-label="Zoom out"
            title="Zoom out (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoomIndex((z) => Math.min(ZOOM_LEVELS.length - 1, z + 1))}
            disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-35 transition-colors"
            aria-label="Zoom in"
            title="Zoom in (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          {zoomIndex > 0 && (
            <button
              type="button"
              onClick={resetZoom}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="Reset zoom"
              title="Reset zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-terracotta-600 text-white transition-colors ml-1"
            aria-label="Close image viewer"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden p-4 sm:p-8">
        {images.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/50 hover:bg-black/80 border border-white/15 text-white flex items-center justify-center transition-all shadow-lg"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        <div
          className={`relative flex items-center justify-center max-w-full max-h-full touch-none ${
            zoomIndex > 0
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-zoom-in'
          }`}
          onClick={(e) => {
            e.stopPropagation();
            if (zoomIndex === 0) {
              setZoomIndex(1);
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentSrc}
            alt={currentItem.alt || title || 'Product preview'}
            draggable={false}
            onError={() => setBrokenUrls((prev) => ({ ...prev, [activeIndex]: true }))}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoomScale})`,
              transformOrigin: 'center center',
            }}
            className={`max-h-[74dvh] max-w-[90vw] sm:max-w-[78vw] object-contain rounded-2xl shadow-2xl ${
              isDragging ? '' : 'transition-transform duration-200 ease-out'
            }`}
          />
        </div>

        {images.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/50 hover:bg-black/80 border border-white/15 text-white flex items-center justify-center transition-all shadow-lg"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      {images.length > 1 && (
        <div
          className="px-4 py-3 border-t border-white/10 bg-black/30 flex items-center justify-center gap-2.5 overflow-x-auto no-scrollbar shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((img, idx) => {
            const thumbSrc = brokenUrls[idx] ? DEFAULT_PLANT_IMAGE : img.url;
            const active = idx === activeIndex;
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => {
                  resetZoom();
                  setActiveIndex(idx);
                }}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                  active
                    ? 'border-sage-400 scale-105 shadow-md'
                    : 'border-white/20 opacity-60 hover:opacity-100'
                }`}
                aria-label={`View image ${idx + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbSrc}
                  alt={img.alt || `${title || 'Plant'} view ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
