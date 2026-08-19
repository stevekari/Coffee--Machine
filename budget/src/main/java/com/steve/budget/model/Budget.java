package com.steve.budget.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Budget Entity — Linked to a User
 * 
 * IMPORTANT: JPA requires a no-argument constructor for all entities.
 */
@Entity
@Table(name = "budgets")
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Many-to-One relationship: many Budgets → one User
     * @JsonIgnore prevents circular reference serialization
     * @JsonProperty allows deserialization from JSON
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal totalBudget;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal dailyLimit;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal monthlyLimit;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column
    private LocalDateTime updatedAt;

    // ════════════════════════════════════════════════════════════════════════════
    // CONSTRUCTORS
    // ════════════════════════════════════════════════════════════════════════════

    /**
     * NO-ARG CONSTRUCTOR (REQUIRED by JPA/Hibernate)
     */
    public Budget() {
    }

    /**
     * Full constructor for creating new budgets
     */
    public Budget(User user, String name, BigDecimal totalBudget, BigDecimal dailyLimit, BigDecimal monthlyLimit) {
        this.user          = user;
        this.name          = name;
        this.totalBudget   = totalBudget;
        this.dailyLimit    = dailyLimit;
        this.monthlyLimit  = monthlyLimit;
        this.createdAt     = LocalDateTime.now();
    }

    // ════════════════════════════════════════════════════════════════════════════
    // CUSTOM DESERIALIZER FOR USER FIELD
    // ════════════════════════════════════════════════════════════════════════════

    /**
     * This method is called by Jackson when deserializing from JSON
     * It extracts the user ID from the incoming JSON and creates a User object
     * 
     * JSON input: { "user": {"id": 1}, "name": "Budget", ... }
     * This method is called with the user object from JSON
     */
    @JsonProperty("user")
    public void setUserFromJson(User jsonUser) {
        System.out.println("   🔧 setUserFromJson called with: " + jsonUser);
        if (jsonUser != null) {
            System.out.println("   🔧 User ID from JSON: " + jsonUser.getId());
            this.user = jsonUser;
        } else {
            System.out.println("   ⚠️  jsonUser is null!");
        }
    }

    // ════════════════════════════════════════════════════════════════════════════
    // GETTERS & SETTERS
    // ════════════════════════════════════════════════════════════════════════════

    public Long getId()                            { return id; }
    public void setId(Long id)                     { this.id = id; }

    public User getUser()                          { return user; }
    public void setUser(User user)                 { this.user = user; }

    public String getName()                        { return name; }
    public void setName(String name)               { this.name = name; }

    public BigDecimal getTotalBudget()             { return totalBudget; }
    public void setTotalBudget(BigDecimal totalBudget) { this.totalBudget = totalBudget; }

    public BigDecimal getDailyLimit()              { return dailyLimit; }
    public void setDailyLimit(BigDecimal dailyLimit)   { this.dailyLimit = dailyLimit; }

    public BigDecimal getMonthlyLimit()            { return monthlyLimit; }
    public void setMonthlyLimit(BigDecimal monthlyLimit) { this.monthlyLimit = monthlyLimit; }

    public LocalDateTime getCreatedAt()            { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt)   { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt()            { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt)   { this.updatedAt = updatedAt; }
}