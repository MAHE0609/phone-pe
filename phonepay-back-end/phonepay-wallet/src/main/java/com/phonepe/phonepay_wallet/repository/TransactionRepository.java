package com.phonepe.phonepay_wallet.repository;

import com.phonepe.phonepay_wallet.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findBySenderUpiOrReceiverUpiOrderByDateDesc(String senderUpi, String receiverUpi);
    List<Transaction> findBySenderUpiOrderByDateDesc(String senderUpi);
    List<Transaction> findByReceiverUpiOrderByDateDesc(String receiverUpi);
}
