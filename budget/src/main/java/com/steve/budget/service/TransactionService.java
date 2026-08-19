package com.steve.budget.service;

import com.steve.budget.dto.TransactionDTO;
import com.steve.budget.model.Transaction;
import com.steve.budget.model.User;
import com.steve.budget.repository.TransactionRepository;
import com.steve.budget.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * TransactionService
 * 
 * PROBLEM: Your controller calls methods like getDailyTransactions() with NO parameters
 * But your service methods REQUIRE userId parameter
 * 
 * SOLUTION: We need two versions of each method:
 *   1. With userId (for authenticated user-specific queries)
 *   2. Without userId (for admin/old code that doesn't pass userId)
 */
@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    @Autowired
    public TransactionService(TransactionRepository transactionRepository,
                              UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    // ════════════════════════════════════════════════════════════════════════════
    // VERSION 1: Methods WITH userId (for multi-user support)
    // ════════════════════════════════════════════════════════════════════════════

    /**
     * Add a new transaction for a user
     * React sends: { userId, name, amount, dateTime, type, category }
     */
    public TransactionDTO addTransaction(TransactionDTO dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Transaction entity = new Transaction(
                user,
                dto.getName(),
                dto.getAmount(),
                dto.getDateTime() != null ? dto.getDateTime() : LocalDateTime.now(),
                dto.getType() != null ? dto.getType() : Transaction.TransactionType.EXPENSE,
                dto.getCategory());

        Transaction saved = transactionRepository.save(entity);
        return toDTO(saved);
    }

    /**
     * Get all transactions for a specific user
     */
    public List<TransactionDTO> getUserTransactions(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return transactionRepository.findAll()
                .stream()
                .filter(t -> t.getUser().getId().equals(userId))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get today's transactions for a user
     */
    public List<TransactionDTO> getDailyTransactions(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        return transactionRepository.findByDateTimeBetweenOrderByDateTimeDesc(startOfDay, endOfDay)
                .stream()
                .filter(t -> t.getUser().getId().equals(userId))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get last 7 days transactions for a user
     */
    public List<TransactionDTO> getWeeklyTransactions(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        LocalDateTime start = LocalDateTime.now().minusDays(7);
        LocalDateTime end = LocalDateTime.now();

        return transactionRepository.findByDateTimeBetweenOrderByDateTimeDesc(start, end)
                .stream()
                .filter(t -> t.getUser().getId().equals(userId))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get this month's transactions for a user
     */
    public List<TransactionDTO> getMonthlyTransactions(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        LocalDateTime start = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime end = LocalDateTime.now();

        return transactionRepository.findByDateTimeBetweenOrderByDateTimeDesc(start, end)
                .stream()
                .filter(t -> t.getUser().getId().equals(userId))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ════════════════════════════════════════════════════════════════════════════
    // VERSION 2: Methods WITHOUT userId (backward compatibility for your controller)
    // These get ALL transactions (no user filter)
    // ════════════════════════════════════════════════════════════════════════════

    /**
     * Get ALL transactions (no user filter)
     * Used by controller that doesn't pass userId
     */
    public List<TransactionDTO> getAllTransactions() {
        return transactionRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get today's ALL transactions (no user filter)
     */
    public List<TransactionDTO> getDailyTransactionsAll() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        return transactionRepository.findByDateTimeBetweenOrderByDateTimeDesc(startOfDay, endOfDay)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get last 7 days ALL transactions (no user filter)
     */
    public List<TransactionDTO> getWeeklyTransactionsAll() {
        LocalDateTime start = LocalDateTime.now().minusDays(7);
        LocalDateTime end = LocalDateTime.now();

        return transactionRepository.findByDateTimeBetweenOrderByDateTimeDesc(start, end)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get this month's ALL transactions (no user filter)
     */
    public List<TransactionDTO> getMonthlyTransactionsAll() {
        LocalDateTime start = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime end = LocalDateTime.now();

        return transactionRepository.findByDateTimeBetweenOrderByDateTimeDesc(start, end)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ════════════════════════════════════════════════════════════════════════════
    // DELETE
    // ════════════════════════════════════════════════════════════════════════════

    /**
     * Delete a transaction by ID
     */
    public void deleteTransaction(Long id) {
        transactionRepository.deleteById(id);
    }

    // ════════════════════════════════════════════════════════════════════════════
    // HELPER: Convert Entity → DTO
    // ════════════════════════════════════════════════════════════════════════════

    /**
     * Convert Transaction entity to TransactionDTO
     */
    private TransactionDTO toDTO(Transaction t) {
        TransactionDTO dto = new TransactionDTO(
                t.getId(),
                t.getName(),
                t.getAmount(),
                t.getDateTime(),
                t.getType(),
                t.getCategory());
        dto.setUserId(t.getUser().getId());
        return dto;
    }
}