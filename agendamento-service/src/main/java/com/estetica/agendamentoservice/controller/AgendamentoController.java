package com.estetica.agendamentoservice.controller;

import com.estetica.agendamentoservice.dto.ServicoDTO;
import com.estetica.agendamentoservice.model.Agendamento;
import com.estetica.agendamentoservice.repository.AgendamentoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agendamentos")
public class AgendamentoController {

    private final AgendamentoRepository repository;
    private final RestClient restClient;

    public AgendamentoController(AgendamentoRepository repository, RestClient.Builder restClientBuilder) {
        this.repository = repository;
        this.restClient = restClientBuilder.build();
    }

    @GetMapping
    public List<Agendamento> listarTodos() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Agendamento> buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> criar(@RequestBody Agendamento agendamento) {
        String url = "http://catalogo-service/api/servicos/" + agendamento.getServicoId();
        try {
            ServicoDTO servico = restClient.get()
                    .uri(url)
                    .retrieve()
                    .body(ServicoDTO.class);

            if (servico == null) {
                return ResponseEntity.badRequest().body("Serviço não encontrado no catálogo.");
            }
            agendamento.setServicoNome(servico.getNome());
            agendamento.setValorCobrado(servico.getPreco());
        } catch (HttpClientErrorException.NotFound e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Serviço ID " + agendamento.getServicoId() + " não existe no catálogo.");
        }

        if (agendamento.getStatus() == null) agendamento.setStatus("AGENDADO");
        if (agendamento.getStatusPagamento() == null) agendamento.setStatusPagamento("PENDENTE");

        Agendamento salvo = repository.save(agendamento);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Agendamento> atualizarStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return repository.findById(id).map(existente -> {
            if (body.containsKey("status")) {
                existente.setStatus(body.get("status"));
            }
            if (body.containsKey("statusPagamento")) {
                existente.setStatusPagamento(body.get("statusPagamento"));
            }
            return ResponseEntity.ok(repository.save(existente));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}