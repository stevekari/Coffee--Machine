package com.steve.budget.service;

import com.steve.budget.dto.BudgetSummaryDTO;
import com.steve.budget.model.Budget;
import com.steve.budget.model.User;
import com.steve.budget.repository.BudgetRepository;
import com.steve.budget.repository.UserRepository;
import com.steve.budget.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * BudgetService
 *
 * Handles all budget-related business logic
 */
@Service
public class BudgetService {

	private final BudgetRepository budgetRepository;
	private final UserRepository userRepository;
	private final TransactionRepository transactionRepository;

	@Autowired
	public BudgetService(BudgetRepository budgetRepository, UserRepository userRepository,
			TransactionRepository transactionRepository) {
		this.budgetRepository = budgetRepository;
		this.userRepository = userRepository;
		this.transactionRepository = transactionRepository;
	}

	// ── CREATE ──────────────────────────────────────────────────────────

	/**
	 * Create a new budget for a user.
	 */
	public Budget createBudget(Budget budget) {
		System.out.println("   📝 createBudget called");
		System.out.println("   Budget: " + budget);
		System.out.println("   Budget.user: " + budget.getUser());

		// Validate budget has a user with valid ID
		if (budget.getUser() == null) {
			throw new RuntimeException("Budget must have a user. User object is null.");
		}

		if (budget.getUser().getId() == null) {
			throw new RuntimeException("Budget must have a valid user ID. User ID is null.");
		}

		Long userId = budget.getUser().getId();
		System.out.println("   🔍 Looking up user with ID: " + userId);

		// Get the User from database
		User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException(
				"User not found with ID: " + userId + ". Make sure you are logged in with a valid user account."));

		System.out.println("   ✅ Found user: " + user.getUsername());

		// Link the budget to the user
		budget.setUser(user);
		budget.setCreatedAt(LocalDateTime.now());

		Budget saved = budgetRepository.save(budget);
		System.out.println("   ✅ Budget saved with ID: " + saved.getId());

		return saved;
	}

	/**
	 * Create or update a budget. If user already has a budget, update it. Otherwise
	 * create new one.
	 */
	public Budget createOrUpdateBudget(Budget budget) {
		System.out.println("   📝 createOrUpdateBudget called");
		System.out.println("   Budget object: " + budget);
		System.out.println("   Budget.user: " + budget.getUser());

		if (budget.getUser() == null) {
			throw new RuntimeException("Budget must have a user. User object is null.");
		}

		if (budget.getUser().getId() == null) {
			throw new RuntimeException("Budget must have a valid user ID. User ID is null.");
		}

		Long userId = budget.getUser().getId();
		System.out.println("   🔍 Looking up user with ID: " + userId);

		// Get the User from database
		User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException(
				"User not found with ID: " + userId + ". Make sure you are logged in with a valid user account."));

		System.out.println("   ✅ Found user: " + user.getUsername());

		// Check if user already has a budget
		return budgetRepository.findFirstByUserOrderByCreatedAtDesc(user).map(existingBudget -> {
			System.out.println("   📝 Updating existing budget ID: " + existingBudget.getId());
			// Update existing budget
			existingBudget.setName(budget.getName());
			existingBudget.setTotalBudget(budget.getTotalBudget());
			existingBudget.setDailyLimit(budget.getDailyLimit());
			existingBudget.setMonthlyLimit(budget.getMonthlyLimit());
			existingBudget.setUpdatedAt(LocalDateTime.now());
			Budget updated = budgetRepository.save(existingBudget);
			System.out.println("   ✅ Budget updated");
			return updated;
		}).orElseGet(() -> {
			System.out.println("   📝 Creating new budget");
			// Create new budget
			budget.setUser(user);
			budget.setCreatedAt(LocalDateTime.now());
			Budget created = budgetRepository.save(budget);
			System.out.println("   ✅ New budget created with ID: " + created.getId());
			return created;
		});
	}

	// ── READ ────────────────────────────────────────────────────────────

	/**
	 * Get all budgets for a user.
	 */
	public List<Budget> getUserBudgets(Long userId) {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
		return budgetRepository.findByUser(user);
	}

	/**
	 * Get the most recent budget for a user.
	 */
	public Budget getUserActiveBudget(Long userId) {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
		return budgetRepository.findFirstByUserOrderByCreatedAtDesc(user)
				.orElseThrow(() -> new RuntimeException("No budget found for user with ID: " + userId));
	}

	/**
	 * Get budget summary with spending totals and remaining amount.
	 */
	public BudgetSummaryDTO getBudgetSummary(Long budgetId) {
		Budget budget = budgetRepository.findById(budgetId)
				.orElseThrow(() -> new RuntimeException("Budget not found with ID: " + budgetId));

		LocalDateTime dayStart = LocalDate.now().atStartOfDay();
		LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
		LocalDateTime now = LocalDateTime.now();
		LocalDateTime allTimeStart = LocalDateTime.of(2000, 1, 1, 0, 0);

		BigDecimal dailySpent = transactionRepository.sumExpensesBetween(dayStart, now);
		BigDecimal monthlySpent = transactionRepository.sumExpensesBetween(monthStart, now);
		BigDecimal totalSpent = transactionRepository.sumExpensesBetween(allTimeStart, now);

		BigDecimal remaining = budget.getTotalBudget().subtract(totalSpent);
		if (remaining.compareTo(BigDecimal.ZERO) < 0) {
			remaining = BigDecimal.ZERO;
		}

		double percentage = 0;
		if (budget.getTotalBudget().compareTo(BigDecimal.ZERO) > 0) {
			percentage = totalSpent.divide(budget.getTotalBudget(), 4, RoundingMode.HALF_UP)
					.multiply(BigDecimal.valueOf(100)).doubleValue();
			if (percentage > 100)
				percentage = 100;
		}

		BudgetSummaryDTO summary = new BudgetSummaryDTO();
		summary.setTotalBudget(budget.getTotalBudget());
		summary.setTotalSpent(totalSpent);
		summary.setRemaining(remaining);
		summary.setDailyLimit(budget.getDailyLimit());
		summary.setDailySpent(dailySpent);
		summary.setMonthlyLimit(budget.getMonthlyLimit());
		summary.setMonthlySpent(monthlySpent);
		summary.setStatusPercentage(percentage);

		return summary;
	}

	// ── UPDATE ──────────────────────────────────────────────────────────

	/**
	 * Update an existing budget.
	 */
	public Budget updateBudget(Long budgetId, Budget updatedBudget) {
		Budget budget = budgetRepository.findById(budgetId)
				.orElseThrow(() -> new RuntimeException("Budget not found with ID: " + budgetId));

		budget.setName(updatedBudget.getName());
		budget.setTotalBudget(updatedBudget.getTotalBudget());
		budget.setDailyLimit(updatedBudget.getDailyLimit());
		budget.setMonthlyLimit(updatedBudget.getMonthlyLimit());
		budget.setUpdatedAt(LocalDateTime.now());

		return budgetRepository.save(budget);
	}

	// ── DELETE ──────────────────────────────────────────────────────────

	/**
	 * Delete a budget.
	 */
	public void deleteBudget(Long budgetId) {
		Budget budget = budgetRepository.findById(budgetId)
				.orElseThrow(() -> new RuntimeException("Budget not found with ID: " + budgetId));
		budgetRepository.deleteById(budgetId);
	}
}