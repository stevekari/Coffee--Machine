package com.steve.budget.repository;

import com.steve.budget.model.Budget;
import com.steve.budget.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {


    List<Budget> findByUser(User user);


    Optional<Budget> findFirstByUserOrderByCreatedAtDesc(User user);


    Optional<Budget> findByUserAndName(User user, String name);
}