import { state } from './state.js';
import { $, chaveNome, texto } from './utils.js';

export function popularSelect(id, valores, label) {
  const select = $(id);
  const valorAtual = select.value;
  select.replaceChildren(new Option(label, ''));

  [...valores]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .forEach(valor => select.add(new Option(valor, valor)));

  if ([...select.options].some(option => option.value === valorAtual)) select.value = valorAtual;
}

export function atualizarFiltros() {
  popularSelect('fDepot', new Set(state.colaboradores.flatMap(pessoa => pessoa.depots)), 'Todos os DEPOTs');
  popularSelect('fOperadora', new Set(state.colaboradores.flatMap(pessoa => pessoa.operadoras)), 'Todas as operadoras');
  popularSelect('fOpcao', new Set(state.colaboradores.flatMap(pessoa => pessoa.opcoes.map(item => item.opcao))), 'Todas as opções');
  popularSelect('fTipo', new Set(state.colaboradores.flatMap(pessoa => [
    ...pessoa.opcoes.map(item => item.tipo),
    ...pessoa.vales.map(item => item.tipo)
  ])), 'Todos os tipos');
  popularSelect('fSolic', new Set(state.colaboradores.flatMap(pessoa => pessoa.vales.map(item => item.solic))), 'Todas as solicitações');
}

export function aplicarFiltros() {
  const nome = chaveNome($('fNome').value);
  const depot = $('fDepot').value;
  const operadora = $('fOperadora').value;
  const opcao = $('fOpcao').value;
  const tipo = $('fTipo').value;
  const solicitacao = $('fSolic').value;

  return state.colaboradores.filter(pessoa => {
    const bateNome = !nome || chaveNome(pessoa.nome).includes(nome) || pessoa.cad.includes(nome);
    const itens = [...pessoa.opcoes, ...pessoa.vales];

    return bateNome
      && (!depot || pessoa.depots.includes(depot))
      && (!operadora || pessoa.operadoras.includes(operadora))
      && (!opcao || pessoa.opcoes.some(item => texto(item.opcao) === opcao))
      && (!tipo || itens.some(item => item.tipo === tipo))
      && (!solicitacao || pessoa.vales.some(item => item.solic === solicitacao));
  });
}
