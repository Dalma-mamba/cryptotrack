import {
    getMarketData,
    getGlobalData,
    getOHLCData
} from "./api.js";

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

const chartContainer = document.querySelector("#price-chart");
const chartCoin = document.querySelector("#chart-coin");
const chartStatus = document.querySelector("#chart-status");

const priceChart = LightweightCharts.createChart(
    chartContainer,
    {
        width: chartContainer.clientWidth,
        height: 400,

        layout: {
            background: {
                color: "#111d33"
            },
            textColor: "#ffffff"
        },

        grid: {
            vertLines: {
                color: "#26364f"
            },
            horzLines: {
                color: "#26364f"
            }
        },

        timeScale: {
            timeVisible: true,
            borderColor: "#26364f"
        }
    }
);

const candleSeries = priceChart.addCandlestickSeries({
    upColor: "#20c997",
    downColor: "#ef4444",
    borderUpColor: "#20c997",
    borderDownColor: "#ef4444",
    wickUpColor: "#20c997",
    wickDownColor: "#ef4444"
});

async function loadPriceChart(coinId, days) {
    chartStatus.textContent = "Loading historical prices...";

    candleSeries.setData([]);

    const data = await getOHLCData(coinId, days);

    if (!data.length) {
        chartStatus.textContent =
            "Unable to load chart data. Please try again.";
        return;
    }

    const candles = data.map(candle => ({
        time: Math.floor(candle[0] / 1000),
        open: candle[1],
        high: candle[2],
        low: candle[3],
        close: candle[4]
    }));

    candleSeries.setData(candles);

    priceChart.timeScale().fitContent();

    chartStatus.textContent = "Historical prices loaded successfully.";
}

let selectedDays = 7;

chartCoin.addEventListener("change", () => {
    loadPriceChart(chartCoin.value, selectedDays);
});

document.querySelectorAll("[data-days]").forEach(button => {
    button.addEventListener("click", () => {

        selectedDays = Number(button.dataset.days);

        document.querySelectorAll("[data-days]").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        loadPriceChart(chartCoin.value, selectedDays);
    });
});

document.querySelector('[data-days="7"]').classList.add("active");

loadPriceChart("bitcoin", 7);

window.addEventListener("resize", () => {
    priceChart.applyOptions({
        width: chartContainer.clientWidth
    });
});
