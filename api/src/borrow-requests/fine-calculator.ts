const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const lateMs = returnDate.getTime() - dueDate.getTime();
  if (lateMs <= 0) return 0;

  const daysLate = Math.ceil(lateMs / MS_PER_DAY);
  return Math.round(daysLate * ratePerDay * 100) / 100;
}