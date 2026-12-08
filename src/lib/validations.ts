import { z } from "zod";
import {
  lineCurrencies,
  lineStatuses,
  transportModes,
} from "./line-options";

const requiredString = z.string().min(1, "This field is required");

export const singInSchema = z.object({
  email: z.string().email(),
});

export const profileSchema = z.object({
  username: requiredString.max(20).regex(/^\w+$/, "Username can only contain letters, numbers, and underscores"),
  name: requiredString.max(50),
  website: z.string().url(),
  bio: z.string().max(250),
  image: z.string(),
});

export type ProfileValues = z.infer<typeof profileSchema>;

const numericString = (message: string) =>
  requiredString.refine(
    (value) => !Number.isNaN(Number(value)),
    message,
  );

export const createLineSchema = z.object({
  origin: requiredString.max(100, "Departure point is too long"),
  destination: requiredString.max(100, "Arrival point is too long"),
  departureAt: requiredString.refine(
    (value) => !Number.isNaN(new Date(value).getTime()),
    "Enter a valid departure date and time",
  ),
  transportMode: z.enum(transportModes, {
    errorMap: () => ({ message: "Choose a transport mode" }),
  }),
  capacityGrams: numericString(
    "Enter the available weight in grams",
  ).refine(
    (value) =>
      Number.isInteger(Number(value)) &&
      Number(value) >= 1 &&
      Number(value) <= 100000000,
    "Enter a whole number of grams between 1 and 100,000,000",
  ),
  pricePerGram: numericString("Enter a price per gram").refine(
    (value) => Number(value) >= 0 && Number(value) <= 1000000,
    "Price per gram must be between 0 and 1,000,000",
  ),
  currency: z.enum(lineCurrencies),
  description: z
    .string()
    .max(1000, "Description cannot be longer than 1000 characters")
    .optional(),
  status: z.enum(lineStatuses),
});

export type CreateLineValues = z.infer<typeof createLineSchema>;

export const lineFilterSchema = z.object({
  origin: z.string().optional(),
  destination: z.string().optional(),
  transportMode: z.string().optional(),
});

export type LineFilterValues = z.infer<typeof lineFilterSchema>;
