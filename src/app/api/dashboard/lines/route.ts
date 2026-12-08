import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/config-db";
import { auth } from "@/lib/auth";
import Line from "@/lib/models/Line";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const lines = await Line.find({ userId: session.user.id })
      .sort({ departureAt: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      lines: lines.map((line) => ({
        _id: line._id.toString(),
        slug: line.slug,
        origin: line.origin,
        destination: line.destination,
        departureAt: line.departureAt,
        transportMode: line.transportMode,
        capacityGrams: line.capacityGrams,
        pricePerGram: line.pricePerGram,
        currency: line.currency,
        description: line.description,
        status: line.status,
        createdAt: line.createdAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching user lines:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const lineId = body?.lineId;

    if (
      !lineId ||
      typeof lineId !== "string" ||
      !Types.ObjectId.isValid(lineId)
    ) {
      return NextResponse.json({ error: "Invalid line id" }, { status: 400 });
    }

    await connectDB();

    const line = await Line.findOneAndDelete({
      _id: new Types.ObjectId(lineId),
      userId: new Types.ObjectId(session.user.id),
    });

    if (!line) {
      return NextResponse.json({ error: "Line not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Line deleted" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting line:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
