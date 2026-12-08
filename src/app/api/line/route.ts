import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/config-db";
import Line from "@/lib/models/Line";
import Profile from "@/lib/models/Profile";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { slug } = body ?? {};

    if (!slug || typeof slug !== "string") {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const line = await Line.findOne({ slug }).lean();

    if (!line) {
      return NextResponse.json({ error: "Line not found" }, { status: 404 });
    }

    const hostProfile = (await Profile.findOne({
      userId: line.userId,
    }).lean()) as {
      userId?: unknown;
      username?: string;
      name?: string;
      image?: string;
    } | null;

    return NextResponse.json(
      {
        line: {
          ...line,
          host: hostProfile
            ? {
                userId: String(hostProfile.userId),
                username: hostProfile.username,
                name: hostProfile.name,
                image: hostProfile.image,
              }
            : {
                userId: String(line.userId),
                name: "CabasHub member",
              },
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching line:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
