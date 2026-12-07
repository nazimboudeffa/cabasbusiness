import { connectDB } from "@/lib/config-db";
import Profile from "@/lib/models/Profile";
import { isUsernameReserved } from "@/lib/reserved-usernames";
import { ObjectId } from "mongodb";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { username, userId } = body;

    if (!username) {
      return NextResponse.json(
        { error: "Username is required" },
        { status: 400 },
      );
    }

    if (isUsernameReserved(username)) {
      return NextResponse.json(
        { isAvailable: false, reason: "reserved" },
        { status: 200 },
      );
    }

    const user = await Profile.findOne({ username });

    if (user) {
      const id = new ObjectId(userId);

      if (user.userId.equals(id)) {
        // Username is taken but belongs to the same user
        return NextResponse.json({ isAvailable: true }, { status: 200 });
      } else {
        // Username is taken by another user
        return NextResponse.json({ isAvailable: false }, { status: 200 });
      }
    } else {
      // Username is available
      return NextResponse.json({ isAvailable: true }, { status: 200 });
    }
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Error", error }, { status: 500 });
  }
}