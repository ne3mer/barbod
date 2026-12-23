import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, Scissors } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The requested page could not be found on Barbod Barber.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-20 text-center text-foreground">
      <div className="mx-auto max-w-md space-y-6 rounded-sm border border-white/10 bg-card p-8 sm:p-10 shadow-2xl">
        <div className="mx-auto flex size-12 items-center justify-center rounded-sm border border-primary/30 bg-primary/10 text-primary">
          <Scissors className="size-5" />
        </div>

        <div className="space-y-2">
          <p className="eyebrow">404 · PAGE NOT FOUND</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm font-light leading-relaxed text-muted-foreground">
            The link may have moved or expired. Return to the Barbod Barber
            homepage or book your next haircut directly.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-sm border border-white/15 bg-transparent px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-white/5"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/book"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Calendar className="size-3.5" />
            <span>Book Appointment</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
