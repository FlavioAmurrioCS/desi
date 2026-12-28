/** Turns a US number such as "(571) 318-0076" into the "+15713180076" that links need. */
export function toE164(phone: string): string {
  return `+1${phone.replace(/\D/g, "")}`;
}
