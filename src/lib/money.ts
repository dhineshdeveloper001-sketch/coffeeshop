/**
 * Formats integer paise into Indian Rupee display string.
 * Avoids floating-point drift by formatting whole rupees and paise directly.
 */
export function formatINR(paise: number, options?: { showZeroDecimals?: boolean }): string {
  const safe = Math.round(paise);
  const negative = safe < 0;
  const abs = Math.abs(safe);
  const rupees = Math.floor(abs / 100);
  const remPaise = abs % 100;

  const formattedRupees = new Intl.NumberFormat("en-IN").format(rupees);
  const showDecimals = remPaise !== 0 || options?.showZeroDecimals === true;
  const sign = negative ? "-" : "";

  if (!showDecimals) {
    return `${sign}₹${formattedRupees}`;
  }
  return `${sign}₹${formattedRupees}.${remPaise.toString().padStart(2, "0")}`;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length <= 4) return "••••";
  return `${"•".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}
