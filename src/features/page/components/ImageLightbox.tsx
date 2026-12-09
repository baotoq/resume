"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import type { KeyboardEvent } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";

interface ImageLightboxProps {
  images: string[];
  index: number;
  onIndexChange: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImageLightbox({
  images,
  index,
  onIndexChange,
  open,
  onOpenChange,
}: ImageLightboxProps) {
  const goNext = () => onIndexChange((index + 1) % images.length);
  const goPrev = () =>
    onIndexChange((index - 1 + images.length) % images.length);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") goNext();
    if (e.key === "ArrowLeft") goPrev();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/80 backdrop-blur-sm" />
        <DialogContent
          showCloseButton={false}
          className="fixed inset-0 z-50 flex translate-x-0 translate-y-0 border-0 bg-transparent p-0 shadow-none outline-hidden sm:max-w-none"
          onInteractOutside={(e) => e.preventDefault()}
          onKeyDown={handleKeyDown}
        >
          <DialogTitle className="sr-only">Image Lightbox</DialogTitle>
          <DialogDescription className="sr-only">
            View images in full size
          </DialogDescription>

          <DialogClose asChild>
            <button
              type="button"
              className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-6 h-6" />
            </button>
          </DialogClose>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 px-3 py-1 rounded-full bg-black/50 text-white text-sm">
              {index + 1} / {images.length}
            </div>
          )}

          <div className="absolute inset-4 z-40 flex items-center justify-center">
            <div className="relative w-full h-full max-h-[95vh]">
              <Image
                src={images[index]}
                alt={`Screenshot ${index + 1} of ${images.length}`}
                fill
                className="object-contain"
                sizes="95vw"
                priority
              />
            </div>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
