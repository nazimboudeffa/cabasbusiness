import mongoose, { Model, Schema, Types, models } from "mongoose";
import {
  lineCurrencies,
  lineStatuses,
  transportModes,
  type LineCurrency,
  type LineStatus,
  type TransportMode,
} from "@/lib/line-options";

export interface LineDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  slug: string;
  origin: string;
  destination: string;
  departureAt: Date;
  transportMode: TransportMode;
  capacityGrams: number;
  pricePerGram: number;
  currency: LineCurrency;
  description?: string;
  status: LineStatus;
  createdAt: Date;
  updatedAt: Date;
}

const lineSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    origin: {
      type: String,
      required: true,
    },
    destination: {
      type: String,
      required: true,
    },
    departureAt: {
      type: Date,
      required: true,
    },
    transportMode: {
      type: String,
      enum: transportModes,
      required: true,
    },
    capacityGrams: {
      type: Number,
      required: true,
      min: 1,
    },
    pricePerGram: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: lineCurrencies,
      default: "EUR",
    },
    description: {
      type: String,
      required: false,
    },
    status: {
      type: String,
      enum: lineStatuses,
      default: "open",
    },
  },
  { timestamps: true, collection: "lines" },
);

const Line: Model<LineDocument> =
  (models.Line as Model<LineDocument>) ||
  mongoose.model<LineDocument>("Line", lineSchema);

export default Line;
