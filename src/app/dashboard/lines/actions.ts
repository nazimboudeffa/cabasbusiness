"use server";

import { randomUUID } from "crypto";
import { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/config-db";
import { toSlug } from "@/lib/helpers";
import Line from "@/lib/models/Line";
import { createLineSchema } from "@/lib/validations";

function parseLineForm(formData: FormData) {
  const values = Object.fromEntries(formData.entries());
  const parsed = createLineSchema.safeParse(values);

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid line data");
  }

  const data = parsed.data;
  const departureAt = new Date(data.departureAt);

  if (Number.isNaN(departureAt.getTime())) {
    throw new Error("Invalid departure date and time");
  }

  return {
    ...data,
    departureAt,
    capacityGrams: Number(data.capacityGrams),
    pricePerGram: Number(data.pricePerGram),
    description: data.description?.trim() || undefined,
  };
}

export async function createLine(formData: FormData) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new Error("You must be signed in to launch a line");
    }

    const data = parseLineForm(formData);
    const originSlug = toSlug(data.origin) || "origin";
    const destinationSlug = toSlug(data.destination) || "destination";

    await connectDB();

    await Line.create({
      userId: new Types.ObjectId(session.user.id),
      slug: `${originSlug}-${destinationSlug}-${randomUUID().slice(0, 8)}`,
      origin: data.origin,
      destination: data.destination,
      departureAt: data.departureAt,
      transportMode: data.transportMode,
      capacityGrams: data.capacityGrams,
      pricePerGram: data.pricePerGram,
      currency: data.currency,
      description: data.description,
      status: data.status,
    });

    revalidatePath("/dashboard");
    revalidatePath("/lines");
  } catch (error) {
    console.error("Error creating line:", error);
    throw error;
  }
}

export async function updateLine(formData: FormData) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new Error("You must be signed in to edit a line");
    }

    const values = Object.fromEntries(formData.entries());
    const lineId = values._id;

    if (
      !lineId ||
      typeof lineId !== "string" ||
      !Types.ObjectId.isValid(lineId)
    ) {
      throw new Error("Line not found");
    }

    const data = parseLineForm(formData);

    await connectDB();

    const result = await Line.findOneAndUpdate(
      {
        _id: new Types.ObjectId(lineId),
        userId: new Types.ObjectId(session.user.id),
      },
      {
        $set: {
          origin: data.origin,
          destination: data.destination,
          departureAt: data.departureAt,
          transportMode: data.transportMode,
          capacityGrams: data.capacityGrams,
          pricePerGram: data.pricePerGram,
          currency: data.currency,
          description: data.description,
          status: data.status,
        },
      },
      { new: true },
    );

    if (!result) {
      throw new Error("Line not found or you are not allowed to edit it");
    }

    revalidatePath("/dashboard");
    revalidatePath("/lines");
    revalidatePath(`/lines/${result.slug}`);
  } catch (error) {
    console.error("Error updating line:", error);
    throw error;
  }
}
