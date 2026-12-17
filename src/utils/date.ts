export function formatYesterdayUTC(date: Date) {
  const yesterday = new Date(date);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  const year = yesterday.getUTCFullYear();
  const month = String(yesterday.getUTCMonth() + 1).padStart(2, "0");
  const day = String(yesterday.getUTCDate()).padStart(2, "0");

  return {
    string: `${year}/${month}/${day}`,
    year,
    month,
    day,
  };
}

export function formatUTC(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return {
    string: `${year}/${month}/${day}`,
    year,
    month,
    day,
  };
}
