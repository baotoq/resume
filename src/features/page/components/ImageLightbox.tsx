"use client";

import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LoaderCircle,
  X,
} from "lucide-react";
import Image from "next/image";
import {
  addTransitionType,
  type KeyboardEvent,
  startTransition,
  ViewTransition,
} from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface ImageLightboxProps {
  images: string[];
  alts?: string[];
  fullSizeLink?: boolean;
  index: number;
  onIndexChange: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImageLightbox({
  images,
  alts,
  fullSizeLink,
  index,
  onIndexChange,
  open,
  onOpenChange,
}: ImageLightboxProps) {
  function move(step: 1 | -1) {
    startTransition(() => {
      addTransitionType(step === 1 ? "next" : "previous");
      onIndexChange((index + step + images.length) % images.length);
    });
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") move(1);
    if (e.key === "ArrowLeft") move(-1);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="fixed inset-0 z-50 flex translate-x-0 translate-y-0 border-0 p-0 shadow-none outline-hidden max-w-none bg-black/70 sm:max-w-none motion-reduce:animate-none"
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
            className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors cursor-pointer"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>
        </DialogClose>

        {fullSizeLink && (
          <a
            href={images[index]}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 rounded-full bg-black/70 text-white text-sm hover:bg-black/90 transition-colors"
          >
            Open full size
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => move(-1)}
              className="absolute left-4 bottom-4 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-50 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              className="absolute right-4 bottom-4 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-50 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {images.length > 1 && (
          <div
            className={`absolute left-1/2 -translate-x-1/2 z-50 px-3 py-1 rounded-full bg-black/50 text-white text-sm ${fullSizeLink ? "top-6" : "bottom-4"}`}
          >
            {index + 1} / {images.length}
          </div>
        )}

        <div className="absolute inset-4 z-40 flex items-center justify-center">
          <ViewTransition
            update={{
              next: "nav-forward",
              previous: "nav-back",
              default: "none",
            }}
          >
            <div className="relative w-full h-full max-h-[95vh]">
              <LoaderCircle
                className="absolute inset-0 m-auto size-8 animate-spin text-white/70 motion-reduce:animate-none"
                aria-hidden="true"
              />
              {images.map((src, position) => (
                <Image
                  key={src}
                  src={src}
                  alt={
                    alts?.[position] ??
                    `Screenshot ${position + 1} of ${images.length}`
                  }
                  fill
                  hidden={position !== index}
                  className="object-contain"
                  sizes="95vw"
                  unoptimized={src.startsWith("/api/")}
                  loading="eager"
                />
              ))}
            </div>
          </ViewTransition>
        </div>
      </DialogContent>
    </Dialog>
  );
}
