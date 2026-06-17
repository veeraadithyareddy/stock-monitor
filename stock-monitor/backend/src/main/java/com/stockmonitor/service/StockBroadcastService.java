package com.stockmonitor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class StockBroadcastService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private StockMarketService marketService;

    /**
     * Tick prices and broadcast to all WebSocket subscribers every 1 second.
     * Topic: /topic/stocks  — full stock list
     * Topic: /topic/summary — market summary metrics
     */
    @Scheduled(fixedRate = 1000)
    public void broadcastStockUpdates() {
        marketService.tickAllPrices();

        // Broadcast all stock data
        messagingTemplate.convertAndSend("/topic/stocks", marketService.getAllStocks());

        // Broadcast market summary separately (lighter payload for header metrics)
        messagingTemplate.convertAndSend("/topic/summary", marketService.getMarketSummary());
    }
}
