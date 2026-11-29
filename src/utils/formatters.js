export function formatINR(amount, compact = false) {
  const value = Number(amount) || 0;
  if (compact) {
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    if (abs >= 100000) {
      const lakhs = abs / 100000;
      return `${sign}₹${lakhs >= 10 ? lakhs.toFixed(1) : lakhs.toFixed(2).replace(/\.00$/, '')}L`;
    }
    if (abs >= 1000) {
      const k = abs / 1000;
      return `${sign}₹${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K`;
    }
    return `${sign}₹${abs.toLocaleString('en-IN')}`;
  }
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function formatPct(value, decimals = 1) {
  const num = Number(value) || 0;
  return `${num.toFixed(decimals)}%`;
}

export function getNowTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}
