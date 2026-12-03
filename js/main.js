import { getMarketData } from "./api.js";

const cryptoList = document.querySelector("#crypto-list");

async function loadCryptoData() {
    const cryptocurrencies = await getMarketData();

    if (!cryptocurrencies.length) {
        cryptoList.innerHTML = "<p>Unable to load market data.</p>";
        return;
    }

    cryptoList.innerHTML = cryptocurrencies.map(coin => `
        <article class="crypto-card">
            <img src="${coin.image}" alt="${coin.name}" width="40">

            <div>
                <h3>${coin.name} (${coin.symbol.toUpperCase()})</h3>
                <p>Price: $${coin.current_price.toLocaleString()}</p>
                <p>24h Change: ${coin.price_change_percentage_24h?.toFixed(2) ?? "N/A"}%</p>
            </div>
        </article>
    `).join("");
}

loadCryptoData();
