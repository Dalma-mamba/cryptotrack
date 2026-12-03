// CryptoTrack - Main JavaScript file

import { getMarketData } from "./api.js";

async function loadCryptoData() {
  const cryptocurrencies = await getMarketData();

  console.log("CryptoTrack Market Data:");
  console.log(cryptocurrencies);
}

loadCryptoData();
