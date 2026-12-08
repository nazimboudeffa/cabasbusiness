"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Markdown from "react-markdown";
import {
  CalendarDays,
  Coins,
  Loader2,
  Pencil,
  Weight,
} from "lucide-react";
import type Line from "@/lib/types/line";
import {
  formatLineDate,
  formatMoney,
  formatPricePerGram,
  formatWeight,
} from "@/lib/helpers";
import { lineStatusLabels } from "@/lib/line-options";
import { buttonVariants } from "@/components/ui/button";
import TransportModeIcon from "@/components/TransportModeIcon";

interface LinePageProps {
  readonly slug: string;
}

export default function LinePage({ slug }: LinePageProps) {
  const { data: session } = useSession();
  const [line, setLine] = useState<Line | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/line", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Line not found");
        }

        return data;
      })
      .then((data) => {
        if (cancelled) return;
        setError(null);
        setLine(data.line);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unknown error");
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex w-full items-center justify-center gap-2 py-20 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading line...
      </div>
    );
  }

  if (error || !line) {
    return (
      <div className="w-full py-20 text-center text-red-600">
        {error ?? "Line not found"}
      </div>
    );
  }

  const isHost = Boolean(
    session?.user?.id && String(line.userId) === String(session.user.id),
  );
  const fullCapacityPrice = line.capacityGrams * line.pricePerGram;
  const statusClasses =
    line.status === "open"
      ? "bg-green-100 text-green-700"
      : line.status === "closed"
        ? "bg-gray-100 text-gray-600"
        : "bg-yellow-100 text-yellow-700";

  return (
    <section className="w-full grow space-y-8">
      <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <TransportModeIcon
                  mode={line.transportMode}
                  className="h-3.5 w-3.5"
                />
                {line.transportMode}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses}`}
              >
                {lineStatusLabels[line.status]}
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              {line.origin} &rarr; {line.destination}
            </h1>
            <p className="text-muted-foreground">
              Offered by{" "}
              {line.host?.username ? (
                <Link
                  href={`/u/${line.host.username}`}
                  className="font-medium text-primary underline-offset-2 hover:underline"
                >
                  @{line.host.username}
                </Link>
              ) : (
                <span className="font-medium">
                  {line.host?.name ?? "a CabasHub member"}
                </span>
              )}
            </p>
          </div>

          {isHost && (
            <Link
              href={`/dashboard/lines/edit/${line.slug}`}
              className={buttonVariants({ variant: "outline" })}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Link>
          )}
        </div>

        <div className="mt-6 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CalendarDays size={18} className="text-primary" />
            <span>{formatLineDate(line.departureAt)}</span>
          </div>
          <div className="flex items-center gap-2">
            <TransportModeIcon
              mode={line.transportMode}
              className="h-4 w-4 text-primary"
            />
            <span>{line.transportMode}</span>
          </div>
          <div className="flex items-center gap-2">
            <Weight size={18} className="text-primary" />
            <span>{formatWeight(line.capacityGrams)} available</span>
          </div>
          <div className="flex items-center gap-2">
            <Coins size={18} className="text-primary" />
            <span>{formatPricePerGram(line.pricePerGram, line.currency)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Coins size={18} className="text-primary" />
            <span>
              {formatMoney(fullCapacityPrice, line.currency)} for the full
              capacity
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t pt-6">
          {!session ? (
            <Link
              href={`/auth/sign-in?callbackUrl=${encodeURIComponent(
                `/lines/${line.slug}`,
              )}`}
              className={buttonVariants({ variant: "default" })}
            >
              Sign in to contact the carrier
            </Link>
          ) : isHost ? (
            <span className="rounded-md bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
              This is your line. Customers can now discover it.
            </span>
          ) : line.host?.username ? (
            <Link
              href={`/u/${line.host.username}`}
              className={buttonVariants({ variant: "default" })}
            >
              Contact @{line.host.username}
            </Link>
          ) : (
            <span className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600">
              This member has not completed their profile yet.
            </span>
          )}
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
        <h2 className="mb-4 text-xl font-semibold">About this line</h2>
        <div className="prose max-w-none text-slate-700">
          {line.description ? (
            <Markdown>{line.description}</Markdown>
          ) : (
            <p className="text-muted-foreground">
              The carrier has not added a description for this line yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
