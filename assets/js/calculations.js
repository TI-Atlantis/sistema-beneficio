import { chaveNome } from './utils.js';

export function calcularValores(pessoa) {
  const opcoes = pessoa.opcoes.map(item => chaveNome(item.opcao)).filter(Boolean);
  const meioAMeio = opcoes.some(opcao => opcao.startsWith('MEIO A MEIO'));
  const alimentacao = opcoes.some(opcao => opcao.startsWith('ALIMENTACAO'));
  const refeicao = opcoes.some(opcao => opcao.startsWith('REFEICAO'));
  const fator = meioAMeio ? 0.5 : 1;
  const ajustar = valor => Math.round((Number(valor || 0) * fator + Number.EPSILON) * 100) / 100;
  const arredondar = valor => Math.round((Number(valor || 0) + Number.EPSILON) * 100) / 100;

  pessoa.soma = { qtd: 0, total: 0, empresa: 0, colab: 0, va: 0, vr: 0 };

  for (const vale of pessoa.vales) {
    vale.opcaoAplicada = meioAMeio ? 'MEIO A MEIO' : (opcoes[0] || '');
    vale.fatorAplicado = fator;
    vale.total = ajustar(vale.totalOriginal ?? vale.total);
    vale.empresa = ajustar(vale.empresaOriginal ?? vale.empresa);
    vale.colab = ajustar(vale.colabOriginal ?? vale.colab);
    vale.va = 0;
    vale.vr = 0;

    if (meioAMeio) {
      vale.va = arredondar(vale.total / 2);
      vale.vr = arredondar(vale.total - vale.va);
    } else if (alimentacao) {
      vale.va = vale.total;
    } else if (refeicao) {
      vale.vr = vale.total;
    }

    pessoa.soma.qtd += Number(vale.qtd || 0);
    pessoa.soma.total += vale.total;
    pessoa.soma.empresa += vale.empresa;
    pessoa.soma.colab += vale.colab;
    pessoa.soma.va += vale.va;
    pessoa.soma.vr += vale.vr;
  }

  for (const campo of ['total', 'empresa', 'colab', 'va', 'vr']) {
    pessoa.soma[campo] = arredondar(pessoa.soma[campo]);
  }
}
