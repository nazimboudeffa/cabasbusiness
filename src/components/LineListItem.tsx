import { CalendarDays, Coins, Weight } from "lucide-react";
import type Line from "@/lib/types/line";
import {
  formatLineDate,
  formatMoney,
  formatPricePerGram,
  formatWeight,
  truncateText,
} from "@/lib/helpers";
import TransportModeIcon from "./TransportModeIcon";

interface LineListItemProps {
  line: Line;
}

export default function LineListItem({ line }: Readonly<LineListItemProps>) {
  const fullCapacityPrice = line.capacityGrams * line.pricePerGram;

  return (
    <article
      id={line._id?.toString()}
      className="relative flex flex-col gap-4 rounded-xl border border-muted bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <TransportModeIcon
                mode={line.transportMode}
                className="h-3.5 w-3.5"
              />
              {line.transportMode}
            </span>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
              Open
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-semibold break-words text-primary">
            {truncateText(line.origin, 40)} &rarr;{" "}
            {truncateText(line.destination, 40)}
          </h2>
        </div>
      </div>

      <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="text-primary" />
          <span>{formatLineDate(line.departureAt)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Weight size={16} className="text-primary" />
          <span>{formatWeight(line.capacityGrams)} available</span>
        </div>
        <div className="flex items-center gap-2">
          <Coins size={16} className="text-primary" />
          <span>{formatPricePerGram(line.pricePerGram, line.currency)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Coins size={16} className="text-primary" />
          <span>
            {formatMoney(fullCapacityPrice, line.currency)} for full capacity
          </span>
        </div>
      </div>
    </article>
  );
}
