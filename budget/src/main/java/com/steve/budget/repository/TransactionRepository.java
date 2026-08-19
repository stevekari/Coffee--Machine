package com.steve.budget.repository;

import com.steve.budget.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;


@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {


    List<Transaction> findByDateTimeBetweenOrderByDateTimeDesc(
            @Param("start") LocalDateTime start,
            @Param("end")   LocalDateTime end
    );


    @Query("SELECT t FROM Transaction t WHERE t.dateTime >= :start ORDER BY t.dateTime DESC")
    List<Transaction> findRecentTransactions(@Param("start") LocalDateTime start);


    @Query("SELECT COALESCE(SUM(t.amount), 0) " +
            "FROM Transaction t " +
            "WHERE t.type = 'EXPENSE' " +
            "AND t.dateTime BETWEEN :start AND :end")
    BigDecimal sumExpensesBetween(
            @Param("start") LocalDateTime start,
            @Param("end")   LocalDateTime end
    );
}