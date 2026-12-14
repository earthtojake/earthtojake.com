"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { SignupForm } from "./SignupForm";

type SignupDialogProps = {
  className?: string;
};

// A "get updates" button that opens the sign-up form in a modal dialog.
// Closes with its close button, Esc or a click outside; focus goes back to the
// button, and the page doesn't scroll behind it.
export function SignupDialog({ className }: SignupDialogProps) {
  const headingId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  // Remounts the form on each opening, so it reads the remembered sign-up,
  // starts clean and takes focus.
  const [openCount, setOpenCount] = useState(0);

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) {
      return;
    }
    setOpenCount((count) => count + 1);
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
  };

  const close = () => {
    dialogRef.current?.close();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    // Fires however it closes (button, Esc, a click outside).
    const handleClose = () => {
      document.documentElement.style.overflow = "";
      triggerRef.current?.focus();
    };
    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("close", handleClose);
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className={className}
      >
        get updates
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        // The dialog fills its box edge to edge, so a click on it (not on its
        // content) is a click on the backdrop.
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            close();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md select-text rounded-lg border border-slate-300 bg-white p-0 text-black shadow-xl backdrop:bg-black/30"
      >
        <div className="relative px-5 pb-5 pt-6 md:px-6">
          <button
            type="button"
            onClick={close}
            aria-label="close"
            className="absolute right-2 top-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-black focus-visible:outline-2 focus-visible:outline-black"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <SignupForm
            key={openCount}
            source="nav"
            variant="dialog"
            headingId={headingId}
            focusOnMount
          />
        </div>
      </dialog>
    </>
  );
}
