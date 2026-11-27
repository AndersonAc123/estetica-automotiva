# Sistema de Gestão para Estética Automotiva / Lava Jato

Trabalho Final (T6) desenvolvido com arquitetura de microsserviços em Java (Spring Boot), containerização via Docker e frontend em **React**.

## 1. Visão Geral do Negócio
O sistema gerencia a tabela de serviços de uma estética automotiva (lavagem simples, lavagem geral, polimento, higienização) e a fila de agendamentos/ordens de serviço dos veículos, integrando os dois domínios de forma desacoplada.

---

## 2. Requisitos Funcionais (RF)

### Módulo: Catálogo de Serviços (`catalogo-service`)
* **RF01 – Cadastrar Serviço:** Permitir cadastrar serviços na tabela de preços informando nome (ex: Lavagem Simples, Lavagem Geral, Polimento, Higienização), descrição, preço e tempo estimado (em minutos).
* **RF02 – Listar e Consultar Serviços:** Permitir listar a tabela completa de serviços e consultar um serviço específico por ID.
* **RF03 – Editar Serviço:** Permitir atualizar preço, descrição ou tempo estimado de um serviço cadastrado.
* **RF04 – Remover Serviço:** Permitir excluir um serviço do catálogo.

### Módulo: Agendamentos / Ordens de Serviço (`agendamento-service`)
* **RF05 – Registrar Agendamento:** Permitir agendar um atendimento informando nome do cliente, telefone (WhatsApp para contato), modelo e placa do veículo, data/hora, serviço desejado, observações especiais do cliente (ex: atenção em alguma peça ou restrição de produto) e forma de pagamento (`PIX`, `CARTAO` ou `DINHEIRO`).
* **RF06 – Validar Serviço e Obter Valor (Regra de Negócio):** Antes de confirmar um agendamento, o `agendamento-service` deve consultar o `catalogo-service` para validar se o serviço existe e puxar automaticamente o nome e o valor da tabela. Caso o serviço não exista, o agendamento deve ser recusado.
* **RF07 – Listar Agendamentos:** Exibir a fila de veículos cadastrados junto com os dados do cliente, observações, forma/status de pagamento e o nome/preço do serviço contratado.
* **RF08 – Atualizar Status do Atendimento e Pagamento:** Permitir avançar o status do serviço (`AGENDADO` → `EM_ANDAMENTO` → `CONCLUIDO` ou `CANCELADO`) e atualizar o status do pagamento (`PENDENTE` → `PAGO`).
* **RF09 – Notificar Cliente via WhatsApp (Frontend):** Disponibilizar um atalho na interface para abrir o WhatsApp com mensagem pronta avisando o cliente quando o veículo estiver pronto.
* **RF10 – Cancelar/Remover Agendamento:** Permitir excluir ou cancelar um agendamento existente.

---

## 3. Requisitos Não Funcionais (RNF)

* **RNF01 – Arquitetura de Microsserviços:** Backend dividido em microsserviços independentes (`catalogo-service` e `agendamento-service`) utilizando Java e Spring Boot.
* **RNF02 – Service Discovery e API Gateway:** Registro dos serviços no `eureka-server` e roteamento centralizado via `api-gateway`.
* **RNF03 – Isolamento de Dados:** Cada microsserviço deve possuir seu próprio banco de dados isolado, usando IDs gerados automaticamente como chave primária.
* **RNF04 – Containerização:** Todos os serviços, bancos de dados e frontend devem rodar em containers Docker orquestrados por um arquivo `docker-compose.yml`.
* **RNF05 – Interface Web Moderna:** Frontend desenvolvido em **React**, consumindo a API REST exposta pelo API Gateway.
* **RNF06 – Comunicação e CORS:** Comunicação via HTTP/JSON com política de CORS configurada no API Gateway.