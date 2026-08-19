package com.steve.budget.controller;

import com.steve.budget.dto.BudgetSummaryDTO;
import com.steve.budget.model.Budget;
import com.steve.budget.service.BudgetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.HashMap;
import java.util.Map;

/**
 * BudgetController — Multi-user support
 *
 * API ENDPOINTS:
 * ──────────────────────────────────────────────────────────────
 *  POST   /api/budget                      → Create new budget
 *  POST   /api/budget/create-or-update     → Create or update budget
 *  GET    /api/budget/user/{userId}       → Get user's budgets
 *  GET    /api/budget/{budgetId}/summary  → Get budget with totals
 *  PUT    /api/budget/{budgetId}          → Update budget
 *  DELETE /api/budget/{budgetId}          → Delete budget
 * ──────────────────────────────────────────────────────────────
 */
@RestController
@RequestMapping("/api/budget")
@CrossOrigin(origins = "http://localhost:5173")
public class BudgetController {

    private final BudgetService budgetService;

    @Autowired
    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    /**
     * POST /api/budget
     * Create a new budget for a user.
     *
     * Request body example:
     * {
     *   "user": { "id": 1 },
     *   "name": "Monthly Budget",
     *   "totalBudget": 1200,
     *   "dailyLimit": 100,
     *   "monthlyLimit": 1200
     * }
     */
    @PostMapping
    public ResponseEntity<Budget> createBudget(@RequestBody Budget budget) {
        System.out.println("📥 POST /api/budget");
        System.out.println("   Budget object: " + budget);
        System.out.println("   User: " + (budget.getUser() != null ? budget.getUser().getId() : "NULL"));
        
        Budget created = budgetService.createBudget(budget);
        return ResponseEntity.ok(created);
    }

    /**
     * POST /api/budget/create-or-update
     * Create a new budget or update existing one for a user.
     *
     * This is the endpoint called by React BudgetSetup component.
     *
     * Request body:
     * {
     *   "user": { "id": 1 },
     *   "name": "My Budget",
     *   "totalBudget": 1500,
     *   "dailyLimit": 120,
     *   "monthlyLimit": 1500
     * }
     */
    @PostMapping("/create-or-update")
    public ResponseEntity<Map<String, Object>> createOrUpdateBudget(@RequestBody Budget budget) {
        System.out.println("========================================");
        System.out.println("📥 POST /api/budget/create-or-update");
        System.out.println("========================================");
        System.out.println("   Budget object: " + budget);
        System.out.println("   Budget name: " + budget.getName());
        System.out.println("   Total budget: " + budget.getTotalBudget());
        System.out.println("   User: " + budget.getUser());
        
        if (budget.getUser() != null) {
            System.out.println("   User ID: " + budget.getUser().getId());
        } else {
            System.out.println("   ❌ User is NULL!");
        }

        try {
            Budget result = budgetService.createOrUpdateBudget(budget);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Budget created/updated successfully");
            response.put("budget", result);

            System.out.println("✅ Budget saved successfully with ID: " + result.getId());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.out.println("❌ ERROR: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());

            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * GET /api/budget/user/{userId}
     * Get all budgets for a specific user.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Budget>> getUserBudgets(@PathVariable Long userId) {
        List<Budget> budgets = budgetService.getUserBudgets(userId);
        return ResponseEntity.ok(budgets);
    }

    /**
     * GET /api/budget/{budgetId}/summary
     * Get budget summary with spending totals and remaining amount.
     */
    @GetMapping("/{budgetId}/summary")
    public ResponseEntity<BudgetSummaryDTO> getBudgetSummary(@PathVariable Long budgetId) {
        BudgetSummaryDTO summary = budgetService.getBudgetSummary(budgetId);
        return ResponseEntity.ok(summary);
    }

    /**
     * PUT /api/budget/{budgetId}
     * Update an existing budget.
     */
    @PutMapping("/{budgetId}")
    public ResponseEntity<Budget> updateBudget(
            @PathVariable Long budgetId,
            @RequestBody Budget updatedBudget) {
        Budget result = budgetService.updateBudget(budgetId, updatedBudget);
        return ResponseEntity.ok(result);
    }

    /**
     * DELETE /api/budget/{budgetId}
     * Delete a budget.
     */
    @DeleteMapping("/{budgetId}")
    public ResponseEntity<Void> deleteBudget(@PathVariable Long budgetId) {
        budgetService.deleteBudget(budgetId);
        return ResponseEntity.noContent().build();
    }
}