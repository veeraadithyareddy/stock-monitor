package com.stockmonitor.controller;

import com.stockmonitor.model.Stock;
import com.stockmonitor.service.StockMarketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collection;
import java.util.Map;

@RestController
@RequestMapping("/api/stocks")
@CrossOrigin(origins = "*")
public class StockController {

    @Autowired
    private StockMarketService marketService;

    /** GET /api/stocks — full list (snapshot) */
    @GetMapping
    public Collection<Stock> getAllStocks() {
        return marketService.getAllStocks();
    }

    /** GET /api/stocks/{ticker} — single stock snapshot */
    @GetMapping("/{ticker}")
    public ResponseEntity<Stock> getStock(@PathVariable String ticker) {
        Stock s = marketService.getStock(ticker);
        if (s == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(s);
    }

    /** GET /api/stocks/summary — market-wide metrics */
    @GetMapping("/summary")
    public Map<String, Object> getSummary() {
        return marketService.getMarketSummary();
    }

    /** POST /api/stocks — add a new stock to the watchlist */
    @PostMapping
    public ResponseEntity<String> addStock(@RequestBody Map<String, Object> body) {
        String ticker = (String) body.get("ticker");
        String name   = (String) body.getOrDefault("name", ticker);
        String sector = (String) body.getOrDefault("sector", "Other");
        double price  = body.containsKey("price")
                ? Double.parseDouble(body.get("price").toString())
                : 100.0;

        if (ticker == null || ticker.isBlank())
            return ResponseEntity.badRequest().body("Ticker is required");

        boolean added = marketService.addStock(ticker, name, sector, price);
        if (!added) return ResponseEntity.badRequest().body("Stock already exists: " + ticker.toUpperCase());
        return ResponseEntity.ok("Added " + ticker.toUpperCase());
    }

    /** DELETE /api/stocks/{ticker} — remove stock from watchlist */
    @DeleteMapping("/{ticker}")
    public ResponseEntity<String> removeStock(@PathVariable String ticker) {
        boolean removed = marketService.removeStock(ticker);
        if (!removed) return ResponseEntity.notFound().build();
        return ResponseEntity.ok("Removed " + ticker.toUpperCase());
    }
}
