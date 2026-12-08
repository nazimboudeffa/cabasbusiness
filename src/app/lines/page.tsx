"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import LineFilterSidebar from "@/components/LineFilterSidebar";
import LineResults from "@/components/LineResults";
import { LineFilterValues } from "@/lib/validations";
import type Line from "@/lib/types/line";

function getTitle({ origin, destination }: LineFilterValues) {
  if (origin && destination) return `${origin} → ${destination}`;
  if (origin) return `Lines from ${origin}`;
  if (destination) return `Lines to ${destination}`;
  return "Shipping lines";
}

export default function Lines() {
  const searchParams = useSearchParams();
  const origin = searchParams.get("origin");
  const destination = searchParams.get("destination");
  const transportMode = searchParams.get("transportMode");
  const page = searchParams.get("page");

  const filterValues = useMemo(
    () => ({
      origin: origin ?? undefined,
      destination: destination ?? undefined,
      transportMode: transportMode ?? undefined,
    }),
    [origin, destination, transportMode],
  );

  const [lines, setLines] = useState<Line[]>([]);
  const [totalLines, setTotalLines] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLines = async () => {
      setLoading(true);

      try {
        const response = await fetch("/api/lines", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...filterValues,
            page: page ? Number.parseInt(page) : 1,
            linesPerPage: 8,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setLines(data.lines ?? []);
        setTotalLines(data.total ?? 0);
      } catch (err) {
        console.error("Failed to fetch lines:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLines();
  }, [filterValues, page]);

  return (
    <main className="m-auto my-10 max-w-6xl space-y-8 px-3">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-3 text-center sm:text-left">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
            {getTitle(filterValues)}
          </h1>
          <p className="text-muted-foreground">
            Find a carrier heading your way and get your products delivered.
          </p>
        </div>
        <Link
          href="/dashboard/lines/new"
          className={buttonVariants({ variant: "default" })}
        >
          Launch a line
        </Link>
      </div>

      <section className="flex flex-col gap-6 md:flex-row">
        <LineFilterSidebar
          key={`${filterValues.origin ?? ""}|${filterValues.destination ?? ""}|${filterValues.transportMode ?? ""}`}
          defaultValues={filterValues}
        />
        {loading ? (
          <p className="grow py-10 text-center text-muted-foreground">
            Loading lines...
          </p>
        ) : (
          <LineResults
            lines={lines}
            totalLines={totalLines}
            filterValues={filterValues}
            page={page ? Number.parseInt(page) : 1}
          />
        )}
      </section>
    </main>
  );
}
