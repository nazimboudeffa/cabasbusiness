"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Coins, Weight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import TransportModeIcon from "@/components/TransportModeIcon";
import {
  formatPricePerGram,
  formatShortLineDate,
  formatWeight,
} from "@/lib/helpers";
import {
  lineStatusLabels,
  type LineCurrency,
  type LineStatus,
  type TransportMode,
} from "@/lib/line-options";

interface DashboardLine {
  _id: string;
  slug: string;
  origin: string;
  destination: string;
  departureAt: string;
  transportMode: TransportMode;
  capacityGrams: number;
  pricePerGram: number;
  currency: LineCurrency;
  status: LineStatus;
}

function getStatusClasses(status: LineStatus) {
  if (status === "open") return "bg-green-100 text-green-700";
  if (status === "closed") return "bg-gray-100 text-gray-600";
  return "bg-yellow-100 text-yellow-700";
}

export default function MyLines() {
  const router = useRouter();
  const [lines, setLines] = useState<DashboardLine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLines = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/dashboard/lines", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Unable to load your lines");
        }

        setLines(data.lines ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchLines();
  }, []);

  async function deleteLine(lineId: string) {
    if (!confirm("Are you sure you want to delete this line?")) return;

    try {
      const response = await fetch("/api/dashboard/lines", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lineId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Unable to delete this line");
      }

      setLines((current) => current.filter((line) => line._id !== lineId));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Unknown error");
    }
  }

  if (isLoading) {
    return <div className="p-4 text-center">Loading your lines...</div>;
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-500">Error: {error}</div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 p-6 text-center text-gray-500">
        <p>You have not launched any line yet.</p>
        <Link
          href="/dashboard/lines/new"
          className={buttonVariants({ variant: "default" })}
        >
          Launch my first line
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <ul className="flex flex-col gap-4">
        {lines.map((line) => (
          <li
            key={line._id}
            className="relative flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-lg"
          >
            <span
              className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-medium ${getStatusClasses(line.status)}`}
            >
              {lineStatusLabels[line.status]}
            </span>

            <div className="min-w-0 pr-24">
              <Link
                href={`/lines/${line.slug}`}
                className="text-lg font-semibold text-gray-800 hover:underline"
              >
                {line.origin} &rarr; {line.destination}
              </Link>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <TransportModeIcon
                    mode={line.transportMode}
                    className="h-3.5 w-3.5"
                  />
                  {line.transportMode}
                </span>
                <span className="flex items-center gap-1">
                  <CalendarDays size={14} />
                  {formatShortLineDate(line.departureAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Weight size={14} />
                  {formatWeight(line.capacityGrams)} available
                </span>
                <span className="flex items-center gap-1">
                  <Coins size={14} />
                  {formatPricePerGram(line.pricePerGram, line.currency)}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => router.push(`/lines/${line.slug}`)}
              >
                View
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  router.push(`/dashboard/lines/edit/${line.slug}`)
                }
              >
                Modify
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => deleteLine(line._id)}
              >
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
