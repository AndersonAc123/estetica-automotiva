package com.estetica.catagoloservice.repository;

import com.estetica.catagoloservice.model.Servico;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServicoRepository extends JpaRepository<Servico, Long> {
}