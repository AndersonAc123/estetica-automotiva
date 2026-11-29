import { useEffect, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:8085/api';
const NOME_ESTABELECIMENTO = 'AutoShine Estética Automotiva';

export default function App() {
  const [logado, setLogado] = useState(() => localStorage.getItem('estetica_logado') === 'true');
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');

  const [aba, setAba] = useState('agendamentos');
  const [servicos, setServicos] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);
  const [erro, setErro] = useState('');
  const [servicoParaExcluir, setServicoParaExcluir] = useState(null);

  const [novoServico, setNovoServico] = useState({
    nome: '',
    descricao: '',
    preco: '',
    tempoEstimadoMin: '',
  });

  const [novoAgendamento, setNovoAgendamento] = useState({
    clienteNome: '',
    clienteTelefone: '',
    veiculoModelo: '',
    veiculoPlaca: '',
    servicoId: '',
    observacoes: '',
    formaPagamento: 'PIX',
    dataHora: '',
  });

  async function carregarDados() {
    setErro('');
    try {
      const [resServicos, resAgendamentos] = await Promise.all([
        fetch(`${API_URL}/servicos`),
        fetch(`${API_URL}/agendamentos`),
      ]);
      if (resServicos.ok) setServicos(await resServicos.json());
      if (resAgendamentos.ok) setAgendamentos(await resAgendamentos.json());
    } catch {
      setErro('Não foi possível conectar ao API Gateway (http://localhost:8085). Verifique se os microsserviços estão rodando.');
    }
  }

  useEffect(() => {
    if (logado) carregarDados();
  }, [logado]);

  function fazerLogin(e) {
    e.preventDefault();
    if (usuario === 'admin' && senha === '1234') {
      localStorage.setItem('estetica_logado', 'true');
      setLogado(true);
      setErroLogin('');
    } else {
      setErroLogin('Usuário ou senha inválidos. (Padrão: admin / 1234)');
    }
  }

  function sair() {
    localStorage.removeItem('estetica_logado');
    setLogado(false);
    setUsuario('');
    setSenha('');
  }

  async function criarServico(e) {
    e.preventDefault();
    setErro('');
    const res = await fetch(`${API_URL}/servicos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...novoServico,
        preco: parseFloat(novoServico.preco),
        tempoEstimadoMin: parseInt(novoServico.tempoEstimadoMin, 10),
      }),
    });

    if (res.ok) {
      setNovoServico({ nome: '', descricao: '', preco: '', tempoEstimadoMin: '' });
      carregarDados();
    } else {
      setErro('Erro ao cadastrar serviço.');
    }
  }

  async function confirmarExclusaoServico() {
    if (!servicoParaExcluir) return;
    await fetch(`${API_URL}/servicos/${servicoParaExcluir.id}`, { method: 'DELETE' });
    setServicoParaExcluir(null);
    carregarDados();
  }

  async function criarAgendamento(e) {
    e.preventDefault();
    setErro('');
    const res = await fetch(`${API_URL}/agendamentos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...novoAgendamento,
        servicoId: Number(novoAgendamento.servicoId),
      }),
    });

    if (res.ok) {
      setNovoAgendamento({
        clienteNome: '',
        clienteTelefone: '',
        veiculoModelo: '',
        veiculoPlaca: '',
        servicoId: '',
        observacoes: '',
        formaPagamento: 'PIX',
        dataHora: '',
      });
      carregarDados();
    } else {
      const msg = await res.text();
      setErro(msg || 'Erro ao criar agendamento.');
    }
  }

  async function atualizarStatus(id, campo, valor) {
    await fetch(`${API_URL}/agendamentos/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [campo]: valor }),
    });
    carregarDados();
  }

  // Separação entre fila ativa e histórico
  const agendamentosAtivos = agendamentos.filter(
    (a) => a.status === 'AGENDADO' || a.status === 'EM_ANDAMENTO'
  );
  const agendamentosHistorico = agendamentos.filter(
    (a) => a.status === 'CONCLUIDO' || a.status === 'CANCELADO'
  );
  const totalFaturado = agendamentosHistorico
    .filter((a) => a.status === 'CONCLUIDO')
    .reduce((soma, a) => soma + Number(a.valorCobrado || 0), 0);

  if (!logado) {
    return (
      <div className="login-page">
        <form className="card login-card" onSubmit={fazerLogin}>
          <h1>{NOME_ESTABELECIMENTO}</h1>
          <p className="muted">Acesse o painel de gestão</p>
          {erroLogin && <div className="erro">{erroLogin}</div>}
          <input
            placeholder="Usuário (admin)"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Senha (1234)"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary">Entrar</button>
        </form>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>{NOME_ESTABELECIMENTO}</h1>
        </div>
        <nav className="tabs">
          <button
            className={aba === 'agendamentos' ? 'active' : ''}
            onClick={() => setAba('agendamentos')}
          >
            Agendamentos ({agendamentosAtivos.length})
          </button>
          <button
            className={aba === 'historico' ? 'active' : ''}
            onClick={() => setAba('historico')}
          >
            Histórico ({agendamentosHistorico.length})
          </button>
          <button
            className={aba === 'servicos' ? 'active' : ''}
            onClick={() => setAba('servicos')}
          >
            Catálogo ({servicos.length})
          </button>
          <button className="btn-sair" onClick={sair}>Sair</button>
        </nav>
      </header>

      {erro && <div className="erro">{erro}</div>}

      {aba === 'agendamentos' && (
        <section className="grid">
          <form className="card form" onSubmit={criarAgendamento}>
            <h2>Novo Agendamento</h2>
            <input
              placeholder="Nome do Cliente"
              value={novoAgendamento.clienteNome}
              onChange={(e) => setNovoAgendamento({ ...novoAgendamento, clienteNome: e.target.value })}
              required
            />
            <input
              placeholder="Telefone / WhatsApp"
              value={novoAgendamento.clienteTelefone}
              onChange={(e) => setNovoAgendamento({ ...novoAgendamento, clienteTelefone: e.target.value })}
              required
            />
            <div className="row">
              <input
                placeholder="Modelo do Veículo"
                value={novoAgendamento.veiculoModelo}
                onChange={(e) => setNovoAgendamento({ ...novoAgendamento, veiculoModelo: e.target.value })}
                required
              />
              <input
                placeholder="Placa"
                value={novoAgendamento.veiculoPlaca}
                onChange={(e) => setNovoAgendamento({ ...novoAgendamento, veiculoPlaca: e.target.value })}
                required
              />
            </div>
            <select
              value={novoAgendamento.servicoId}
              onChange={(e) => setNovoAgendamento({ ...novoAgendamento, servicoId: e.target.value })}
              required
            >
              <option value="">Selecione um serviço...</option>
              {servicos.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome} — R$ {Number(s.preco).toFixed(2)}
                </option>
              ))}
            </select>
            <div className="row">
              <select
                value={novoAgendamento.formaPagamento}
                onChange={(e) => setNovoAgendamento({ ...novoAgendamento, formaPagamento: e.target.value })}
              >
                <option value="PIX">PIX</option>
                <option value="CARTAO">Cartão</option>
                <option value="DINHEIRO">Dinheiro</option>
              </select>
              <input
                type="datetime-local"
                value={novoAgendamento.dataHora}
                onChange={(e) => setNovoAgendamento({ ...novoAgendamento, dataHora: e.target.value })}
                required
              />
            </div>
            <input
              placeholder="Observações (opcional)"
              value={novoAgendamento.observacoes}
              onChange={(e) => setNovoAgendamento({ ...novoAgendamento, observacoes: e.target.value })}
            />
            <button type="submit" className="btn-primary">Agendar</button>
          </form>

          <div className="lista">
            {agendamentosAtivos.length === 0 && (
              <div className="card muted">Nenhum agendamento em aberto na fila.</div>
            )}
            {agendamentosAtivos.map((a) => (
              <div key={a.id} className="card item">
                <div className="item-info">
                  <h3>{a.clienteNome} — {a.veiculoModelo} ({a.veiculoPlaca})</h3>
                  <p>
                    <strong>{a.servicoNome}</strong> • R$ {Number(a.valorCobrado).toFixed(2)} • {a.formaPagamento}
                  </p>
                  <p className="muted">
                    {a.dataHora ? new Date(a.dataHora).toLocaleString('pt-BR') : ''}
                    {a.observacoes ? ` • Obs: ${a.observacoes}` : ''}
                  </p>
                  <div className="controls">
                    <select
                      value={a.status}
                      onChange={(e) => atualizarStatus(a.id, 'status', e.target.value)}
                    >
                      <option value="AGENDADO">AGENDADO</option>
                      <option value="EM_ANDAMENTO">EM_ANDAMENTO</option>
                      <option value="CONCLUIDO">CONCLUIDO (Mover p/ Histórico)</option>
                      <option value="CANCELADO">CANCELADO (Mover p/ Histórico)</option>
                    </select>
                    <select
                      value={a.statusPagamento}
                      onChange={(e) => atualizarStatus(a.id, 'statusPagamento', e.target.value)}
                    >
                      <option value="PENDENTE">PENDENTE</option>
                      <option value="PAGO">PAGO</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {aba === 'historico' && (
        <section className="lista">
          <div className="card resumo">
            <span>Total em serviços concluídos:</span>
            <strong>R$ {totalFaturado.toFixed(2)}</strong>
          </div>

          {agendamentosHistorico.length === 0 && (
            <div className="card muted">Nenhum serviço finalizado ou cancelado ainda.</div>
          )}

          {agendamentosHistorico.map((a) => (
            <div key={a.id} className="card item">
              <div className="item-info">
                <h3>{a.clienteNome} — {a.veiculoModelo} ({a.veiculoPlaca})</h3>
                <p>
                  <strong>{a.servicoNome}</strong> • R$ {Number(a.valorCobrado).toFixed(2)} • {a.formaPagamento}
                </p>
                <p className="muted">
                  {a.dataHora ? new Date(a.dataHora).toLocaleString('pt-BR') : ''}
                  {a.observacoes ? ` • Obs: ${a.observacoes}` : ''}
                </p>
                <div className="controls">
                  <span className={`badge ${a.status === 'CONCLUIDO' ? 'badge-ok' : 'badge-cancel'}`}>
                    {a.status}
                  </span>
                  <select
                    value={a.statusPagamento}
                    onChange={(e) => atualizarStatus(a.id, 'statusPagamento', e.target.value)}
                  >
                    <option value="PENDENTE">PENDENTE</option>
                    <option value="PAGO">PAGO</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {aba === 'servicos' && (
        <section className="grid">
          <form className="card form" onSubmit={criarServico}>
            <h2>Novo Serviço</h2>
            <input
              placeholder="Nome (ex: Lavagem Geral)"
              value={novoServico.nome}
              onChange={(e) => setNovoServico({ ...novoServico, nome: e.target.value })}
              required
            />
            <input
              placeholder="Descrição"
              value={novoServico.descricao}
              onChange={(e) => setNovoServico({ ...novoServico, descricao: e.target.value })}
              required
            />
            <div className="row">
              <input
                type="number"
                step="0.01"
                placeholder="Preço (R$)"
                value={novoServico.preco}
                onChange={(e) => setNovoServico({ ...novoServico, preco: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Tempo (min)"
                value={novoServico.tempoEstimadoMin}
                onChange={(e) => setNovoServico({ ...novoServico, tempoEstimadoMin: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-primary">Adicionar Serviço</button>
          </form>

          <div className="lista">
            {servicos.map((s) => (
              <div key={s.id} className="card item">
                <div>
                  <h3>{s.nome}</h3>
                  <p>{s.descricao}</p>
                  <span className="badge">R$ {Number(s.preco).toFixed(2)}</span>
                  <span className="badge">{s.tempoEstimadoMin} min</span>
                </div>
                <button className="btn-danger" onClick={() => setServicoParaExcluir(s)}>
                  Excluir
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {servicoParaExcluir && (
        <div className="modal-overlay">
          <div className="card modal">
            <h2>Confirmar exclusão</h2>
            <p>
              Tem certeza que deseja excluir o serviço <strong>{servicoParaExcluir.nome}</strong> do catálogo?
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setServicoParaExcluir(null)}>
                Cancelar
              </button>
              <button className="btn-danger" onClick={confirmarExclusaoServico}>
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}