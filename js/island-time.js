export const zones = {
  manual: '手動',
  'Asia/Taipei': '台北',
  'Europe/London': '英國・倫敦',
  'America/New_York': '美國・紐約'
};

export function localTime(zone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year:'numeric', month:'numeric', day:'numeric',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  }).formatToParts(now);
  const fields = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
  return {
    date: Date.UTC(fields.year, fields.month - 1, fields.day) / 86400000,
    minute: fields.hour * 60 + fields.minute
  };
}
