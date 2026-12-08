export function formatMoney(amount: number, currency: string = "EUR") {
    if (currency === "USD") {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);
    } else if (currency === "DZD") {
      return new Intl.NumberFormat("fr-DZ", {
        style: "currency",
        currency: "DZD",
      }).format(amount);
    } else {
      return new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
      }).format(amount);
    }
  }
  
  export function toSlug(str: string) {
    return str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");
  }

  export function truncateText(text: string, maxLength: number) {
    if (!text) return "";
    return text.length > maxLength ? text.slice(0, maxLength) + "…" : text;
  }

  export function formatLineDate(date: string | Date | undefined) {
    if (!date) return "Date to be confirmed";
    const parsed = typeof date === "string" ? new Date(date) : date;
    if (Number.isNaN(parsed.getTime())) return "Date to be confirmed";
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    }).format(parsed);
  }

  export function formatShortLineDate(date: string | Date | undefined) {
    if (!date) return "";
    const parsed = typeof date === "string" ? new Date(date) : date;
    if (Number.isNaN(parsed.getTime())) return "";
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(parsed);
  }

  export function toDateTimeLocal(date: string | Date | undefined) {
    if (!date) return "";
    const parsed = typeof date === "string" ? new Date(date) : date;
    if (Number.isNaN(parsed.getTime())) return "";

    const pad = (value: number) => String(value).padStart(2, "0");

    return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(
      parsed.getDate(),
    )}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
  }

  export function formatWeight(grams: number | undefined) {
    if (grams === undefined || grams === null) return "";
    if (grams >= 1000) {
      return `${(grams / 1000).toLocaleString("en-GB", {
        maximumFractionDigits: 2,
      })} kg`;
    }
    return `${grams.toLocaleString("en-GB")} g`;
  }

  export function formatPricePerGram(
    amount: number | undefined,
    currency: string = "EUR",
  ) {
    if (amount === undefined || amount === null) return "";
    return `${formatMoney(amount, currency)} / g`;
  }
