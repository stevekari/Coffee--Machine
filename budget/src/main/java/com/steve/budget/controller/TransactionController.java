package com.steve.budget.controller;

import com.steve.budget.dto.TransactionDTO;
import com.steve.budget.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * TransactionController
 *
 * FIXED VERSION - Supports both:
 *   1. User-scoped transactions: /api/transactions/user/{userId}/...
 *   2. General transactions: /api/transactions/... (gets ALL)
 *
 * YOUR ORIGINAL CONTROLLER CALLED:
 *   - transactionService.getDailyTransactions()           ← NO userId parameter
 *   - transactionService.getWeeklyTransactions()          ← NO userId parameter
 *   - transactionService.getMonthlyTransactions()         ← NO userId parameter
 *
 * NEW FIXED CONTROLLER:
 *   - Calls service methods that DON'T require userId for backward compatibility
 *   - Also includes NEW routes with userId for proper multi-user support
 */
@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    @Autowired
    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // ════════════════════════════════════════════════════════════════════════════
    // OLD ENDPOINTS (backward compatible - gets ALL transactions)
    // ════════════════════════════════════════════════════════════════════════════

    /**
     * POST /api/transactions
     * Add a new transaction
     */
    
    @RequestMapping("/")
    public String Home() {
    	return "<h1>Hello</h1>";
    }
    @PostMapping
    public ResponseEntity<TransactionDTO> addTransaction(@RequestBody TransactionDTO dto) {
        TransactionDTO created = transactionService.addTransaction(dto);
        return ResponseEntity.ok(created);
    }

    /**
     * GET /api/transactions
     * Get ALL transactions (all users)
     */
    @GetMapping
    public ResponseEntity<List<TransactionDTO>> getAllTransactions() {
        return ResponseEntity.ok(transactionService.getAllTransactions());
    }

    /**
     * GET /api/transactions/daily
     * Get ALL transactions from today (all users)
     */
    @GetMapping("/daily")
    public ResponseEntity<List<TransactionDTO>> getDailyTransactions() {
        return ResponseEntity.ok(transactionService.getDailyTransactionsAll());
    }

    /**
     * GET /api/transactions/weekly
     * Get ALL transactions from last 7 days (all users)
     */
    @GetMapping("/weekly")
    public ResponseEntity<List<TransactionDTO>> getWeeklyTransactions() {
        return ResponseEntity.ok(transactionService.getWeeklyTransactionsAll());
    }

    /**
     * GET /api/transactions/monthly
     * Get ALL transactions from this month (all users)
     */
    @GetMapping("/monthly")
    public ResponseEntity<List<TransactionDTO>> getMonthlyTransactions() {
        return ResponseEntity.ok(transactionService.getMonthlyTransactionsAll());
    }

    /**
     * PUT /api/transactions/{id}
     * Update an existing transaction
     */
    @PutMapping("/{id}")
    public ResponseEntity<TransactionDTO> updateTransaction(@PathVariable Long id, @RequestBody TransactionDTO dto) {
        TransactionDTO updated = transactionService.updateTransaction(id, dto);
        return ResponseEntity.ok(updated);
    }

    /**
     * PATCH /api/transactions/{id}
     * Partially update an existing transaction
     */
    @PatchMapping("/{id}")
    public ResponseEntity<TransactionDTO> patchTransaction(@PathVariable Long id, @RequestBody TransactionDTO dto) {
        TransactionDTO updated = transactionService.updateTransaction(id, dto);
        return ResponseEntity.ok(updated);
    }

    /**
     * DELETE /api/transactions/{id}
     * Delete a transaction
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable Long id) {
        transactionService.deleteTransaction(id);
        return ResponseEntity.noContent().build();
    }

    // ════════════════════════════════════════════════════════════════════════════
    // NEW ENDPOINTS (user-scoped - proper multi-user support)
    // ════════════════════════════════════════════════════════════════════════════

    /**
     * GET /api/transactions/user/{userId}
     * Get ALL transactions for a specific user
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<TransactionDTO>> getUserTransactions(@PathVariable Long userId) {
        return ResponseEntity.ok(transactionService.getUserTransactions(userId));
    }

    /**
     * GET /api/transactions/user/{userId}/daily
     * Get today's transactions for a user
     */
    @GetMapping("/user/{userId}/daily")
    public ResponseEntity<List<TransactionDTO>> getUserDailyTransactions(@PathVariable Long userId) {
        return ResponseEntity.ok(transactionService.getDailyTransactions(userId));
    }

    /**
     * GET /api/transactions/user/{userId}/weekly
     * Get last 7 days transactions for a user
     */
    @GetMapping("/user/{userId}/weekly")
    public ResponseEntity<List<TransactionDTO>> getUserWeeklyTransactions(@PathVariable Long userId) {
        return ResponseEntity.ok(transactionService.getWeeklyTransactions(userId));
    }

    /**
     * GET /api/transactions/user/{userId}/monthly
     * Get this month's transactions for a user
     */
    @GetMapping("/user/{userId}/monthly")
    public ResponseEntity<List<TransactionDTO>> getUserMonthlyTransactions(@PathVariable Long userId) {
        return ResponseEntity.ok(transactionService.getMonthlyTransactions(userId));
    }
}