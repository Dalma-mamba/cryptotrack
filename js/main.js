// CryptoTrack - Main JavaScript file

import { getMarketData } from "./api.js";

const marketSummary = document.querySelector("#market-summary");
const cryptoList = document.querySelector("#crypto-list");

function formatUsd(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 1 ? 2 : 6,
  }).format(value);
}

function formatCompactUsd(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderMarketSummary(cryptocurrencies) {
  const totalMarketCap = cryptocurrencies.reduce(
    (total, coin) => total + (coin.market_cap ?? 0),
    0
  );
  const gainers = cryptocurrencies.filter(
    (coin) => (coin.price_change_percentage_24h ?? 0) >= 0
  ).length;

  marketSummary.innerHTML = `
    <article>
      <span>Tracked market cap</span>
      <strong>${formatCompactUsd(totalMarketCap)}</strong>
    </article>
    <article>
      <span>24h gainers</span>
      <strong>${gainers} / ${cryptocurrencies.length}</strong>
    </article>
  `;
}

function renderCryptocurrencies(cryptocurrencies) {
  cryptoList.innerHTML = cryptocurrencies
    .map((coin) => {
      const change = coin.price_change_percentage_24h ?? 0;
      const changeClass = change >= 0 ? "positive" : "negative";
      const changeLabel = `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`;
      const safeName = escapeHtml(coin.name);
      const safeSymbol = escapeHtml(coin.symbol);
      const safeImage = escapeHtml(coin.image);

      return `
        <article class="crypto-card">
          <div class="coin">
            <img src="${safeImage}" alt="" loading="lazy" width="40" height="40">
            <div>
              <strong>${safeName}</strong>
              <span>${safeSymbol.toUpperCase()}</span>
            </div>
          </div>
          <div class="coin-value">
            <strong>${formatUsd(coin.current_price)}</strong>
            <span class="${changeClass}" aria-label="24 hour change ${changeLabel}">
              ${changeLabel}
            </span>
          </div>
        </article>
      `;
    })
    .join("");
  cryptoList.setAttribute("aria-busy", "false");
}

async function loadCryptoData() {
  try {
    const cryptocurrencies = await getMarketData();
    renderMarketSummary(cryptocurrencies);
    renderCryptocurrencies(cryptocurrencies);
  } catch (error) {
    console.error("Could not fetch crypto data:", error);
    marketSummary.innerHTML = "<p>Market summary unavailable.</p>";
    cryptoList.innerHTML = `
      <p class="error" role="alert">
        ${error.message} Please check your connection and try again.
      </p>
      <button type="button" id="retry-market">Retry</button>
    `;
    cryptoList.setAttribute("aria-busy", "false");
    document
      .querySelector("#retry-market")
      ?.addEventListener("click", loadCryptoData);
  }
}

loadCryptoData();
