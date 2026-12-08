import { Car, Plane, Ship, TrainFront } from "lucide-react";
import type { TransportMode } from "@/lib/line-options";

const icons = {
  Flight: Plane,
  Boat: Ship,
  Train: TrainFront,
  Car: Car,
} as const;

interface TransportModeIconProps {
  mode: TransportMode | string;
  className?: string;
}

export default function TransportModeIcon({
  mode,
  className,
}: Readonly<TransportModeIconProps>) {
  const Icon = icons[mode as keyof typeof icons] ?? Plane;
  return <Icon className={className} />;
}
