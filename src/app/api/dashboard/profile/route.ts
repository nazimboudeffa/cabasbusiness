import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/config-db";
import Profile from "@/lib/models/Profile";
import { auth } from "@/lib/auth";
import { isUsernameReserved } from "@/lib/reserved-usernames";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!session.user.id) {
      return NextResponse.json({ error: "User ID not found" }, { status: 403 });
    }

    await connectDB();

    const userId = new ObjectId(session.user.id);
    const profile = await Profile.findOne({ userId });

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!session.user.id) {
      return NextResponse.json({ error: "User ID not found" }, { status: 403 });
    }

    const body = await request.json();
    const username =
      typeof body?.username === "string" ? body.username.trim() : "";

    if (!username) {
      return NextResponse.json(
        { error: "Username is required" },
        { status: 400 },
      );
    }

    if (isUsernameReserved(username)) {
      return NextResponse.json(
        { error: "This username is reserved and cannot be used" },
        { status: 400 },
      );
    }

    await connectDB();

    const userId = new ObjectId(session.user.id);

    const existing = await Profile.findOne({ username });
    if (existing && !existing.userId.equals(userId)) {
      return NextResponse.json(
        { error: "Username is already taken" },
        { status: 409 },
      );
    }

    // Find the profile by userId and update it, or create a new one if it doesn't exist
    const profile = await Profile.findOneAndUpdate(
      { userId },
      { ...body, username, userId },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    console.error("Error saving user profile:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
