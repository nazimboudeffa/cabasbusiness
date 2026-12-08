"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { transportModes } from "@/lib/line-options";
import { LineFilterValues } from "@/lib/validations";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface LineFilterSidebarProps {
  defaultValues: LineFilterValues;
}

export default function LineFilterSidebar({
  defaultValues,
}: Readonly<LineFilterSidebarProps>) {
  const router = useRouter();
  const [origin, setOrigin] = useState(defaultValues.origin ?? "");
  const [destination, setDestination] = useState(
    defaultValues.destination ?? "",
  );
  const [transportMode, setTransportMode] = useState(
    defaultValues.transportMode ?? "",
  );

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const searchParams = new URLSearchParams();
    if (origin.trim()) searchParams.set("origin", origin.trim());
    if (destination.trim()) {
      searchParams.set("destination", destination.trim());
    }
    if (transportMode && transportMode !== "Any") {
      searchParams.set("transportMode", transportMode);
    }

    router.push(`/lines?${searchParams.toString()}`);
  }

  function resetFilters() {
    setOrigin("");
    setDestination("");
    setTransportMode("");
    router.push("/lines");
  }

  return (
    <aside className="mb-4 h-fit w-full rounded-lg border bg-background p-4 md:sticky md:top-4 md:mb-0 md:w-[280px]">
      <form onSubmit={onSubmit}>
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="origin">From</Label>
            <Input
              id="origin"
              name="origin"
              placeholder="Departure city or country"
              value={origin}
              onChange={(event) => setOrigin(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="destination">To</Label>
            <Input
              id="destination"
              name="destination"
              placeholder="Arrival city or country"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="transportMode">Transport mode</Label>
            <Select
              value={transportMode || "Any"}
              onValueChange={(value) =>
                setTransportMode(value === "Any" ? "" : value)
              }
            >
              <SelectTrigger id="transportMode">
                <SelectValue placeholder="Any mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Any">Any mode</SelectItem>
                {transportModes.map((mode) => (
                  <SelectItem key={mode} value={mode}>
                    {mode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full">
            Filter lines
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={resetFilters}
          >
            Reset
          </Button>
        </div>
      </form>
    </aside>
  );
}
