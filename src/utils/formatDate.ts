export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat().format(new Date(timestamp));
}
