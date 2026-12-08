import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/config-db";
import { auth } from "@/lib/auth";
import Line from "@/lib/models/Line";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { slug } = body;

    if (!slug || typeof slug !== "string") {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    await connectDB();

    const line = await Line.findOne({
      slug,
      userId: session.user.id,
    }).lean();

    if (!line) {
      return NextResponse.json({ error: "Line not found" }, { status: 404 });
    }

    return NextResponse.json({ line }, { status: 200 });
  } catch (error) {
    console.error("Error fetching user line:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
