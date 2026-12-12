const ANALYTICS_URL = (import.meta.env.VITE_ANALYTICS_API_URL || '/analytics-api')
  .replace(/\/+$/, '');

export async function analyzeCementCsv(file, language) {
  const form = new FormData();
  form.append('file', file);

  const response = await fetch(
    `${ANALYTICS_URL}/analyze?language=${encodeURIComponent(language)}`,
    { method: 'POST', body: form }
  );
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = result?.detail;
    const message = typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail.map((item) => item.msg).filter(Boolean).join(', ')
        : `Analytics request failed (${response.status})`;
    throw new Error(message);
  }

  if (
    !result?.latest_month_co2
    || !Array.isArray(result.alerts)
    || !Number.isFinite(Number(result.latest_month_co2.total))
  ) {
    throw new Error('Invalid response from the cement analytics service');
  }

  return result;
}
