import { cn } from "@/lib/utils";
import { LineFilterValues } from "@/lib/validations";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import LineListItem from "./LineListItem";
import type Line from "@/lib/types/line";

const linesPerPage = 8;

interface LineResultsProps {
  lines: Line[];
  totalLines: number;
  filterValues: LineFilterValues;
  page: number;
}

export default function LineResults({
  lines,
  totalLines,
  filterValues,
  page = 1,
}: Readonly<LineResultsProps>) {
  return (
    <div className="grow space-y-4">
      {lines?.map((line) => (
        <Link
          key={line._id.toString()}
          href={`/lines/${line.slug}`}
          className="block"
        >
          <LineListItem line={line} />
        </Link>
      ))}
      {lines?.length === 0 && (
        <p className="m-auto py-10 text-center text-muted-foreground">
          No lines match your search. Try adjusting your filters.
        </p>
      )}
      {lines?.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={Math.ceil(totalLines / linesPerPage)}
          filterValues={filterValues}
        />
      )}
    </div>
  );
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  filterValues: LineFilterValues;
}

function Pagination({
  currentPage,
  totalPages,
  filterValues: { origin, destination, transportMode },
}: Readonly<PaginationProps>) {
  function generatePageLink(page: number) {
    const searchParams = new URLSearchParams({
      ...(origin && { origin }),
      ...(destination && { destination }),
      ...(transportMode && { transportMode }),
      page: page.toString(),
    });

    return `/lines?${searchParams.toString()}`;
  }

  return (
    <div className="flex items-center justify-between pt-2">
      <Link
        href={generatePageLink(currentPage - 1)}
        className={cn(
          "flex items-center gap-2 text-sm font-semibold",
          currentPage <= 1 && "invisible",
        )}
      >
        <ArrowLeft size={16} />
        Previous
      </Link>
      <span className="text-sm font-semibold">
        Page {currentPage} of {totalPages}
      </span>
      <Link
        href={generatePageLink(currentPage + 1)}
        className={cn(
          "flex items-center gap-2 text-sm font-semibold",
          currentPage >= totalPages && "invisible",
        )}
      >
        Next
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
