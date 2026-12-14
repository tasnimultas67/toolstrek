import { checkApiRateLimit } from "../../../../../lib/apiRateLimit.js";

const FRANKFURTER_API = "https://api.frankfurter.dev/v2";

function ratesError(status = 502) {
  return Response.json(
    { error: "Live currency reference rates are temporarily unavailable. Please try again shortly." },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET(request) {
  const rateLimitResponse = checkApiRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const requestOptions = {
      headers: { Accept: "application/json" },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(12000),
    };
    const [ratesResponse, currenciesResponse] = await Promise.all([
      fetch(`${FRANKFURTER_API}/rates?base=USD`, requestOptions),
      fetch(`${FRANKFURTER_API}/currencies`, requestOptions),
    ]);
    if (!ratesResponse.ok || !currenciesResponse.ok) return ratesError();

    const [rateRows, currencyRows] = await Promise.all([ratesResponse.json(), currenciesResponse.json()]);
    if (!Array.isArray(rateRows) || !Array.isArray(currencyRows)) return ratesError();
    const validRates = rateRows.filter((row) =>
      /^[A-Z]{3}$/.test(row?.quote) && Number.isFinite(Number(row?.rate)) && Number(row.rate) > 0 && /^\d{4}-\d{2}-\d{2}$/.test(row?.date),
    );
    const rates = Object.fromEntries(validRates.map((row) => [row.quote, Number(row.rate)]));
    const rateDates = Object.fromEntries(validRates.map((row) => [row.quote, row.date]));
    rates.USD = 1;
    rateDates.USD ??= validRates[0]?.date ?? null;

    const namesByCode = new Map(currencyRows
      .filter((item) => item?.type === "currency" && /^[A-Z]{3}$/.test(item.iso_code))
      .map((item) => [item.iso_code, item]));
    const currencies = Object.keys(rates)
      .filter((code) => namesByCode.has(code))
      .map((code) => {
        const item = namesByCode.get(code);
        return { code, name: item.name, symbol: item.symbol ?? null };
      })
      .sort((left, right) => {
        if (left.code === "USD") return -1;
        if (right.code === "USD") return 1;
        if (left.code === "BDT") return -1;
        if (right.code === "BDT") return 1;
        return left.name.localeCompare(right.name) || left.code.localeCompare(right.code);
      });
    if (!currencies.some((item) => item.code === "USD") || !currencies.some((item) => item.code === "BDT")) return ratesError();

    return Response.json({
      base: "USD",
      currencies,
      rates,
      rateDates,
      source: "Frankfurter",
      sourceUrl: "https://frankfurter.dev/",
    }, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400" } });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return ratesError(timedOut ? 504 : 502);
  }
}
