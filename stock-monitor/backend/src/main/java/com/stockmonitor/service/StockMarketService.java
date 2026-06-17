package com.stockmonitor.service;

import com.stockmonitor.model.Stock;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class StockMarketService {

    private final Map<String, Stock> stockMap = new ConcurrentHashMap<>();
    private final Random random = new Random();

    // Volatility per ticker (annualized daily sigma scaled to tick)
    private final Map<String, Double> volatilityMap = Map.of(
        "AAPL",  0.0030,
        "MSFT",  0.0025,
        "GOOGL", 0.0032,
        "AMZN",  0.0035,
        "TSLA",  0.0070,
        "NVDA",  0.0055,
        "META",  0.0040,
        "NFLX",  0.0045
    );

    private final String[] COLORS = {
        "#378ADD", "#1D9E75", "#D85A30", "#7F77DD",
        "#BA7517", "#D4537E", "#3B6D11", "#993C1D"
    };

    public StockMarketService() {
        initializeStocks();
    }

    private void initializeStocks() {
        Object[][] initialData = {
            {"AAPL",  "Apple Inc.",          "Technology",   189.50,  52400000L,  COLORS[0]},
            {"MSFT",  "Microsoft Corp.",     "Technology",   415.20,  18900000L,  COLORS[1]},
            {"GOOGL", "Alphabet Inc.",       "Technology",   175.80,  22100000L,  COLORS[2]},
            {"AMZN",  "Amazon.com Inc.",     "Retail",       198.40,  31500000L,  COLORS[3]},
            {"TSLA",  "Tesla Inc.",          "Automotive",   248.70,  98700000L,  COLORS[4]},
            {"NVDA",  "NVIDIA Corp.",        "Semiconductors",875.30, 41200000L,  COLORS[5]},
            {"META",  "Meta Platforms Inc.", "Social Media", 510.60,  17800000L,  COLORS[6]},
            {"NFLX",  "Netflix Inc.",        "Streaming",    630.25,  8900000L,   COLORS[7]},
        };

        for (Object[] row : initialData) {
            Stock s = new Stock(
                (String) row[0],
                (String) row[1],
                (String) row[2],
                (double) row[3],
                (long)   row[4],
                (String) row[5]
            );
            stockMap.put(s.getTicker(), s);
        }
    }

    /**
     * Tick all stock prices using Geometric Brownian Motion (GBM).
     * price(t+dt) = price(t) * exp((mu - sigma^2/2)*dt + sigma*sqrt(dt)*Z)
     * For simplicity we approximate with price * (1 + drift + sigma*Z).
     */
    public void tickAllPrices() {
        for (Stock stock : stockMap.values()) {
            double sigma = volatilityMap.getOrDefault(stock.getTicker(), 0.003);
            double mu    = 0.00005; // tiny upward drift
            double z     = random.nextGaussian();
            double pct   = mu + sigma * z;

            double newPrice = Math.max(1.0, stock.getPrice() * (1.0 + pct));
            stock.setPrice(newPrice);
            stock.addHistory(newPrice);

            // Volume fluctuation ±5% with random bursts
            long baseVol = (long)(stock.getVolume() * (0.97 + random.nextDouble() * 0.06));
            long burst   = random.nextDouble() < 0.05 ? (long)(baseVol * 0.15) : 0;
            stock.setVolume(baseVol + burst);
        }
    }

    public Collection<Stock> getAllStocks() {
        return stockMap.values();
    }

    public Stock getStock(String ticker) {
        return stockMap.get(ticker.toUpperCase());
    }

    public boolean addStock(String ticker, String name, String sector, double price) {
        String key = ticker.toUpperCase();
        if (stockMap.containsKey(key)) return false;
        String color = COLORS[stockMap.size() % COLORS.length];
        Stock s = new Stock(key, name, sector, price, 5_000_000L, color);
        stockMap.put(key, s);
        return true;
    }

    public boolean removeStock(String ticker) {
        return stockMap.remove(ticker.toUpperCase()) != null;
    }

    public Map<String, Object> getMarketSummary() {
        Collection<Stock> all = stockMap.values();
        long gainers  = all.stream().filter(s -> s.getChangePct() > 0).count();
        long losers   = all.stream().filter(s -> s.getChangePct() < 0).count();
        double avgChg = all.stream().mapToDouble(Stock::getChangePct).average().orElse(0);
        Stock best    = all.stream().max(Comparator.comparingDouble(Stock::getChangePct)).orElse(null);
        Stock worst   = all.stream().min(Comparator.comparingDouble(Stock::getChangePct)).orElse(null);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("total",       all.size());
        summary.put("gainers",     gainers);
        summary.put("losers",      losers);
        summary.put("unchanged",   all.size() - gainers - losers);
        summary.put("avgChange",   Math.round(avgChg * 100.0) / 100.0);
        summary.put("topGainer",   best  != null ? best.getTicker()  : "-");
        summary.put("topLoser",    worst != null ? worst.getTicker() : "-");
        summary.put("topGainerPct", best  != null ? Math.round(best.getChangePct()  * 100.0) / 100.0 : 0.0);
        summary.put("topLoserPct",  worst != null ? Math.round(worst.getChangePct() * 100.0) / 100.0 : 0.0);
        return summary;
    }
}
