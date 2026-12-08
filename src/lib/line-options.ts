export const transportModes = ["Flight", "Boat", "Train", "Car"] as const;

export type TransportMode = (typeof transportModes)[number];

export const lineStatuses = ["open", "closed", "draft"] as const;

export type LineStatus = (typeof lineStatuses)[number];

export const lineStatusLabels: Record<LineStatus, string> = {
  open: "Open",
  closed: "Closed",
  draft: "Draft",
};

export const lineCurrencies = ["USD", "EUR", "DZD"] as const;

export type LineCurrency = (typeof lineCurrencies)[number];
