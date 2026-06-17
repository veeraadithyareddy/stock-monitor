package com.stockmonitor.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class Stock {

    private String ticker;
    private String name;
    private String sector;
    private double price;
    private double openPrice;
    private double prevClose;
    private double high;
    private double low;
    private long volume;
    private double change;
    private double changePct;
    private String color;
    private List<Double> history;
    private Instant lastUpdated;

    // Constructor for initial creation
    public Stock(String ticker, String name, String sector, double initialPrice, long baseVolume, String color) {
        this.ticker = ticker;
        this.name = name;
        this.sector = sector;
        this.price = initialPrice;
        this.openPrice = initialPrice;
        this.prevClose = initialPrice;
        this.high = initialPrice;
        this.low = initialPrice;
        this.volume = baseVolume;
        this.change = 0.0;
        this.changePct = 0.0;
        this.color = color;
        this.history = new ArrayList<>();
        this.history.add(initialPrice);
        this.lastUpdated = Instant.now();
    }

    public Stock() {
        this.history = new ArrayList<>();
    }

    // Getters
    public String getTicker()     { return ticker; }
    public String getName()       { return name; }
    public String getSector()     { return sector; }
    public double getPrice()      { return Math.round(price * 100.0) / 100.0; }
    public double getOpenPrice()  { return Math.round(openPrice * 100.0) / 100.0; }
    public double getPrevClose()  { return Math.round(prevClose * 100.0) / 100.0; }
    public double getHigh()       { return Math.round(high * 100.0) / 100.0; }
    public double getLow()        { return Math.round(low * 100.0) / 100.0; }
    public long   getVolume()     { return volume; }
    public double getChange()     { return Math.round(change * 100.0) / 100.0; }
    public double getChangePct()  { return Math.round(changePct * 10000.0) / 10000.0; }
    public String getColor()      { return color; }
    public List<Double> getHistory() { return history; }

    @JsonProperty("lastUpdated")
    public String getLastUpdatedStr() { return lastUpdated != null ? lastUpdated.toString() : null; }

    // Setters
    public void setTicker(String ticker)       { this.ticker = ticker; }
    public void setName(String name)           { this.name = name; }
    public void setSector(String sector)       { this.sector = sector; }
    public void setColor(String color)         { this.color = color; }

    public void setPrice(double price) {
        this.price = price;
        if (price > this.high) this.high = price;
        if (price < this.low)  this.low  = price;
        this.change    = price - openPrice;
        this.changePct = (change / openPrice) * 100.0;
        this.lastUpdated = Instant.now();
    }

    public void setVolume(long volume)         { this.volume = volume; }
    public void setOpenPrice(double openPrice) { this.openPrice = openPrice; }
    public void setPrevClose(double prevClose) { this.prevClose = prevClose; }

    public void addHistory(double p) {
        history.add(Math.round(p * 100.0) / 100.0);
        if (history.size() > 120) history.remove(0);
    }
}
