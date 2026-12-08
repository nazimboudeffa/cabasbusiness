import type {
  LineCurrency,
  LineStatus,
  TransportMode,
} from "@/lib/line-options";

export interface LineHostProfile {
  userId: string;
  username?: string;
  name?: string;
  image?: string;
}

interface Line {
  _id: string;
  userId: string;
  slug: string;
  origin: string;
  destination: string;
  departureAt: string | Date;
  transportMode: TransportMode;
  capacityGrams: number;
  pricePerGram: number;
  currency: LineCurrency;
  description?: string;
  status: LineStatus;
  host?: LineHostProfile;
  createdAt: Date;
  updatedAt?: Date;
}

export default Line;
