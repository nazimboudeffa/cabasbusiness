import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/config-db";
import Line from "@/lib/models/Line";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      page = 1,
      linesPerPage = 8,
      includePast = false,
      ...filters
    } = body ?? {};

    const safePage = Math.max(1, Number(page) || 1);
    const safeLinesPerPage = Math.min(
      50,
      Math.max(1, Number(linesPerPage) || 8),
    );
    const skip = (safePage - 1) * safeLinesPerPage;

    const mongoFilters: Record<string, unknown> = { status: "open" };

    if (typeof filters.origin === "string" && filters.origin.trim()) {
      mongoFilters.origin = {
        $regex: escapeRegex(filters.origin.trim()),
        $options: "i",
      };
    }

    if (
      typeof filters.destination === "string" &&
      filters.destination.trim()
    ) {
      mongoFilters.destination = {
        $regex: escapeRegex(filters.destination.trim()),
        $options: "i",
      };
    }

    if (
      typeof filters.transportMode === "string" &&
      filters.transportMode &&
      filters.transportMode !== "Any"
    ) {
      mongoFilters.transportMode = filters.transportMode;
    }

    if (!includePast) {
      mongoFilters.departureAt = { $gte: startOfToday() };
    }

    const lines = await Line.find(mongoFilters)
      .sort({ departureAt: 1, createdAt: -1 })
      .skip(skip)
      .limit(safeLinesPerPage)
      .lean();

    const total = await Line.countDocuments(mongoFilters);

    return NextResponse.json({ lines, total }, { status: 200 });
  } catch (error) {
    console.error("Error fetching lines:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
