const formatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** microCMS の日時文字列（UTC）を日本時間の YYYY/MM/DD にする */
export const formatDate = (date: string): string => formatter.format(new Date(date));
