import { getMarketData, getGlobalData } from "./api.js";

const cryptoList = document.querySelector("#crypto-list");
const marketStats = document.querySelector("#market-stats");
const searchInput = document.querySelector("#crypto-search");

let allCryptocurrencies = [];

function displayMarketStats(data) {
    if (!data) {
        marketStats.textContent = "Market statistics unavailable.";
        return;
    }

    marketStats.innerHTML = `
        <article class="stat-card">
            <h3>Total Market Cap</h3>
            <p>$${(data.total_market_cap.usd / 1e12).toFixed(2)}T</p>
        </article>

        <article class="stat-card">
            <h3>24h Trading Volume</h3>
            <p>$${(data.total_volume.usd / 1e9).toFixed(2)}B</p>
        </article>

        <article class="stat-card">
            <h3>Bitcoin Dominance</h3>
            <p>${data.market_cap_percentage.btc.toFixed(2)}%</p>
        </article>
    `;
}

function displayCryptocurrencies(coins) {
    if (!coins.length) {
        cryptoList.innerHTML = "<p>No cryptocurrencies found.</p>";
        return;
    }

    cryptoList.innerHTML = coins.map(coin => `
        <article class="crypto-card">
            <img src="${coin.image}" alt="${coin.name}" width="40">

            <div>
                <h3>${coin.name} (${coin.symbol.toUpperCase()})</h3>
                <p>Price: $${coin.current_price.toLocaleString()}</p>
                <p>24h Change: ${
                    coin.price_change_percentage_24h?.toFixed(2) ?? "N/A"
                }%</p>
            </div>
        </article>
    `).join("");
}

async function loadCryptoData() {
    allCryptocurrencies = await getMarketData();

    displayCryptocurrencies(allCryptocurrencies);

    const globalData = await getGlobalData();

    displayMarketStats(globalData);
}

searchInput.addEventListener("input", () => {
    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredCoins = allCryptocurrencies.filter(coin =>
        coin.name.toLowerCase().includes(searchTerm) ||
        coin.symbol.toLowerCase().includes(searchTerm)
    );

    displayCryptocurrencies(filteredCoins);
});

loadCryptoData();
