"use client";

import { Lock } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ExperienceDiagrams } from "@/lib/resume-schema";
import { ImageLightbox } from "./ImageLightbox";

export function DiagramsButton({ label, images }: ExperienceDiagrams) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [error, unlock, pending] = useActionState(
    async (_previous: string | null, form: FormData) => {
      const response = await fetch("/api/diagrams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: form.get("password") }),
      }).catch(() => null);
      if (response?.ok) {
        setUnlocked(true);
        return null;
      }
      return response?.status === 401
        ? "Wrong password. Try again."
        : "The diagrams are not available right now.";
    },
    null,
  );

  return (
    <>
      <button
        type="button"
        data-pdf-hidden
        onClick={() => setOpen(true)}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-(--color-accent-start)/50 bg-(--color-accent-start)/5 px-3 py-2 text-sm font-semibold text-(--color-accent-strong-start) transition-colors motion-reduce:transition-none hover:border-(--color-accent-start) hover:bg-(--color-accent-start)/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-start)"
      >
        <Lock className="size-4" aria-hidden="true" />
        {label}
      </button>

      {unlocked ? (
        <ImageLightbox
          images={images.map((image) => image.src)}
          alts={images.map((image) => image.alt)}
          fullSizeLink
          index={index}
          onIndexChange={setIndex}
          open={open}
          onOpenChange={setOpen}
        />
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogTitle>{label}</DialogTitle>
            <DialogDescription>
              These diagrams are private. Ask me for the password.
            </DialogDescription>
            <form action={unlock} className="flex flex-col gap-3">
              <label
                htmlFor="diagram-password"
                className="text-sm font-semibold"
              >
                Password
              </label>
              <input
                id="diagram-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={200}
                aria-describedby={error ? "diagram-error" : undefined}
                aria-invalid={!!error}
                className="h-11 rounded-md border border-border bg-background px-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-start)"
              />
              {error && (
                <p
                  id="diagram-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              )}
              <Button type="submit" className="h-11" disabled={pending}>
                {pending ? "Checking…" : "Show diagrams"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
