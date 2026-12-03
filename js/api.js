// CryptoTrack - API functions

const API_URL = "https://api.coingecko.com/api/v3";
const REQUEST_TIMEOUT_MS = 15000;
const API_KEY = globalThis.COIN_GECKO_API_KEY ?? "";

export async function getMarketData() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${API_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=24h`,
      {
        headers: {
          accept: "application/json",
        },
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API request failed (${response.status}).`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("CoinGecko API returned an unexpected response.");
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Market data request timed out.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getGlobalData() {
  try {
    const headers = {
      accept: "application/json",
    };
    if (API_KEY) {
      headers["x-cg-demo-api-key"] = API_KEY;
    }

    const response = await fetch(`${API_URL}/global`, { headers });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();

    return result.data;
  } catch (error) {
    console.error("Could not fetch global data:", error);
    return null;
  }
}

export async function getOHLCData(coinId, days = 7) {
  try {
    const headers = {
      accept: "application/json",
    };
    if (API_KEY) {
      headers["x-cg-demo-api-key"] = API_KEY;
    }

    const response = await fetch(
      `${API_URL}/coins/${encodeURIComponent(coinId)}/ohlc?vs_currency=usd&days=${days}`,
      { headers }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Could not fetch chart data:", error);
    return [];
  }
}
