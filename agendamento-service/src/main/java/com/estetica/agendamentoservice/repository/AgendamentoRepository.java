package com.estetica.agendamentoservice.repository;

import com.estetica.agendamentoservice.model.Agendamento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {
}