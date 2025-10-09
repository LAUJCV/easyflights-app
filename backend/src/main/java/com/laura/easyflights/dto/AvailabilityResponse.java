package com.laura.easyflights.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * DTO para representar la respuesta de disponibilidad.
 */
public class AvailabilityResponse {

    private boolean available;
    private List<LocalDate> blockedDays;
    private String message;

    // ===== Constructor =====
    public AvailabilityResponse(boolean available, List<LocalDate> blockedDays, String message) {
        this.available = available;
        this.blockedDays = blockedDays;
        this.message = message;
    }

    // ===== Getters =====
    public boolean isAvailable() {
        return available;
    }

    public List<LocalDate> getBlockedDays() {
        return blockedDays;
    }

    public String getMessage() {
        return message;
    }

    // ===== Setters =====
    public void setAvailable(boolean available) {
        this.available = available;
    }

    public void setBlockedDays(List<LocalDate> blockedDays) {
        this.blockedDays = blockedDays;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
