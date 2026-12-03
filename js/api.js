// CryptoTrack - API functions

const API_URL = "https://api.coingecko.com/api/v3";
const API_KEY = "CG-m76ZJiGnPkPCBZjtGhpm5dzC";

export async function getMarketData() {
  try {
    const response = await fetch(
      `${API_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1`,
      {
        headers: {
          accept: "application/json",
          "x-cg-demo-api-key": API_KEY,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Could not fetch crypto data:", error);
    throw error;
  }
}
