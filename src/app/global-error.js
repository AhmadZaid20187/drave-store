"use client";

import "./globals.css";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import FullPageMessage, { primaryAction } from "@/components/ui/FullPageMessage";
import { reportError } from "@/lib/sentry/report";

// Shown only when the root layout itself fails, so it brings its own <html>.
// Every other error is handled by error.js.
export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error(error);
    reportError(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <title>Something went wrong | DRAVE</title>
        <FullPageMessage
          code="Error"
          title="Something went wrong."
          text="We couldn't load DRAVE. Please try again in a moment."
          actions={
            <button type="button" onClick={() => reset()} className={primaryAction}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              Try again
            </button>
          }
        />
      </body>
    </html>
  );
}
