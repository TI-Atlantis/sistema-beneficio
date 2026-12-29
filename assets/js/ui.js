import { state } from './state.js';
import { $, dinheiro, elemento, texto } from './utils.js';

export function atualizarIndicadores(lista = state.colaboradores) {
  $('statPessoas').textContent = lista.length;
  $('statItens').textContent = lista.reduce((total, pessoa) => total + pessoa.quantidadeBeneficios, 0);
  $('statTotal').textContent = dinheiro(lista.reduce((total, pessoa) => total + pessoa.soma.total, 0));
}

export function renderizar(lista) {
  const tbody = $('linhas');
  tbody.replaceChildren();
  $('contador').textContent = `${lista.length} colaborador(es)`;

  if (!lista.length) {
    const row = elemento('tr');
    const cell = elemento('td', 'empty', 'Nenhum colaborador encontrado.');
    cell.colSpan = 10;
    row.append(cell);
    tbody.append(row);
    return;
  }

  for (const pessoa of lista) {
    const row = elemento('tr');
    row.append(
      elemento('td', '', pessoa.cad || '—'),
      elemento('td', '', pessoa.nome),
      elemento('td', '', pessoa.depots.join(', ') || '—')
    );

    row.append(elemento('td', '', pessoa.operadoras.join(', ') || '—'));

    const opcaoCell = elemento('td');
    const opcoes = [...new Set(pessoa.opcoes.map(item => texto(item.opcao)).filter(Boolean))];
    if (opcoes.length) opcoes.forEach(opcao => opcaoCell.append(elemento('span', 'pill', opcao)));
    else opcaoCell.textContent = '—';
    row.append(opcaoCell);

    const beneficiosCell = elemento('td');
    const tipos = [...new Set([
      ...pessoa.opcoes.map(item => item.tipo),
      ...pessoa.vales.map(item => item.solic || item.tipo)
    ].filter(Boolean))];
    tipos.slice(0, 4).forEach(tipo => beneficiosCell.append(elemento('span', 'pill', tipo)));
    if (tipos.length > 4) beneficiosCell.append(elemento('span', 'pill', `+${tipos.length - 4}`));
    row.append(beneficiosCell);

    row.append(
      elemento('td', 'money', dinheiro(pessoa.soma.va)),
      elemento('td', 'money', dinheiro(pessoa.soma.vr)),
      elemento('td', 'money', dinheiro(pessoa.soma.total))
    );

    const actionCell = elemento('td');
    const detailsButton = elemento('button', 'details', 'Detalhes');
    detailsButton.addEventListener('click', () => abrirDetalhes(pessoa.id));
    actionCell.append(detailsButton);
    row.append(actionCell);
    tbody.append(row);
  }
}

export function abrirDetalhes(id) {
  const pessoa = state.colaboradores.find(item => item.id === id);
  if (!pessoa) return;

  $('detNome').textContent = pessoa.nome;
  $('detInfo').textContent = `Cadastro: ${pessoa.cad || 'não informado'} · DEPOT: ${pessoa.depots.join(', ') || 'não informado'}`;
  const body = $('detOpcoes');
  body.replaceChildren();

  const itens = [...pessoa.opcoes, ...pessoa.vales];
  if (!itens.length) {
    const row = elemento('tr');
    const cell = elemento('td', 'empty', 'Nenhum benefício detalhado.');
    cell.colSpan = 7;
    row.append(cell);
    body.append(row);
  } else {
    for (const item of itens) {
      const row = elemento('tr');
      row.append(
        elemento('td', '', item.origem),
        elemento('td', '', item.opcaoAplicada || item.opcao || item.tipo || '—'),
        elemento('td', '', item.operadora || item.solic || '—'),
        elemento('td', '', item.qtd ? String(item.qtd) : '—'),
        elemento('td', 'money', item.total ? dinheiro(item.total) : '—'),
        elemento('td', 'money', item.empresa ? dinheiro(item.empresa) : '—'),
        elemento('td', 'money', item.colab ? dinheiro(item.colab) : '—')
      );
      body.append(row);
    }
  }

  const totais = $('detTotais');
  totais.replaceChildren();
  [['Quantidade', pessoa.soma.qtd], ['Total', dinheiro(pessoa.soma.total)], ['Empresa', dinheiro(pessoa.soma.empresa)], ['Colaborador', dinheiro(pessoa.soma.colab)]]
    .forEach(([label, valor]) => {
      const box = elemento('div', 'totalbox');
      box.append(elemento('span', '', label), elemento('strong', '', String(valor)));
      totais.append(box);
    });

  $('modal').classList.add('open');
  $('modal').setAttribute('aria-hidden', 'false');
}
