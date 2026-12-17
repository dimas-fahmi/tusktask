export function formatUTC(_date: Date) {
  const year = _date.getUTCFullYear();
  const month = _date.getUTCMonth() + 1;
  const date = _date.getUTCDate();

  return {
    string: `${year}/${month}/${date}`,
    year,
    month,
    date,
  };
}
