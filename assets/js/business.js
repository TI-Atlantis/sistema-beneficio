import { calcularValores } from './calculations.js';
import { obterOuCriar, rowsDaAba, valorCampo } from './excel.js';
import { chaveNome, numero, texto } from './utils.js';

function processarOpcoes(workbook, mapa) {
  const abas = workbook.SheetNames;
  const abaVT = abas.find(nome => chaveNome(nome).includes('OPCOES VT'));
  const abaGJA = abas.find(nome => chaveNome(nome).includes('OPCOES VA VR GJA'));
  const abaSSZ = abas.find(nome => chaveNome(nome).includes('OPCOES VA VR SSZ'));

  if (!abaVT || !abaGJA || !abaSSZ) {
    throw new Error('O arquivo de opções precisa conter as abas OPÇÕES VT - SSZ E GJA, OPÇÕES VA VR GJA e OPÇÕES VA VR SSZ.');
  }

  for (const [aba, depotFixo] of [[abaGJA, 'GJA'], [abaSSZ, 'SSZ']]) {
    for (const row of rowsDaAba(workbook, aba)) {
      const nome = valorCampo(row, ['NOME']);
      if (!texto(nome)) continue;

      const pessoa = obterOuCriar(mapa, {
        cad: valorCampo(row, ['CAD']),
        nome,
        depot: depotFixo
      });

      pessoa.opcoes.push({
        origem: 'Opções',
        opcao: texto(valorCampo(row, ['OPÇÃO', 'OPCAO'])),
        tipo: 'VA/VR',
        operadora: '',
        solic: '',
        qtd: 0,
        total: 0,
        empresa: 0,
        colab: 0,
        cargo: texto(valorCampo(row, ['CARGO']))
      });
    }
  }

  for (const row of rowsDaAba(workbook, abaVT)) {
    const nome = valorCampo(row, ['NOME']);
    if (!texto(nome)) continue;

    const pessoa = obterOuCriar(mapa, {
      nome,
      depot: texto(valorCampo(row, ['DEPOT']))
    });

    pessoa.opcoes.push({
      origem: 'Transporte',
      opcao: '',
      tipo: texto(valorCampo(row, ['TIPO'])),
      operadora: texto(valorCampo(row, ['OPERADORA'])),
      solic: '',
      qtd: 0,
      total: 0,
      empresa: 0,
      colab: 0
    });
  }
}

function processarVales(workbook, mapa) {
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new Error('O arquivo de vales não possui uma aba válida.');

  const linhas = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: true });
  let cadastro = '';
  let nome = '';
  let cabecalhoEncontrado = false;

  for (const row of linhas) {
    const colunaCadastro = texto(row[0]);
    const colunaNome = texto(row[1]);

    if (chaveNome(colunaCadastro) === 'CADASTRO' && chaveNome(colunaNome) === 'NOME') {
      cabecalhoEncontrado = true;
      continue;
    }
    if (!cabecalhoEncontrado) continue;
    if (chaveNome(colunaCadastro) === 'TOTAL GERAL') break;
    if (chaveNome(colunaCadastro).startsWith('BS') || chaveNome(colunaNome).includes('RELACAO DE VALES')) continue;

    if (colunaCadastro && /^\d+$/.test(colunaCadastro)) cadastro = colunaCadastro;
    if (colunaNome && !/^\d+$/.test(colunaNome)) nome = colunaNome;

    const tipo = texto(row[4]);
    const solic = texto(row[6]);
    if ((!tipo && !solic) || !nome) continue;

    const pessoa = obterOuCriar(mapa, { cad: cadastro, nome });
    pessoa.vales.push({
      origem: 'Relatório de vales',
      opcao: '',
      tipo,
      operadora: '',
      solic,
      qtd: numero(row[7]),
      totalOriginal: numero(row[8]),
      empresaOriginal: numero(row[9]),
      colabOriginal: numero(row[10]),
      total: numero(row[8]),
      empresa: numero(row[9]),
      colab: numero(row[10])
    });
  }
}

function anexarPessoasSemCadastro(mapa) {
  const porNome = new Map();

  for (const pessoa of mapa.values()) {
    const chave = chaveNome(pessoa.nome);
    if (!chave) continue;
    if (!porNome.has(chave)) porNome.set(chave, []);
    porNome.get(chave).push(pessoa);
  }

  for (const pessoa of Array.from(mapa.values())) {
    if (pessoa.cad) continue;

    const candidatos = (porNome.get(chaveNome(pessoa.nome)) || []).filter(item => item.cad);
    if (candidatos.length !== 1) continue;

    const destino = candidatos[0];
    destino.depots = new Set([...destino.depots, ...pessoa.depots]);
    destino.opcoes.push(...pessoa.opcoes);
    destino.vales.push(...pessoa.vales);
    mapa.delete(pessoa.id);
  }
}

export function consolidar(opcoesFile, valesFile) {
  const mapa = new Map();
  processarOpcoes(opcoesFile, mapa);
  processarVales(valesFile, mapa);
  anexarPessoasSemCadastro(mapa);

  const resultado = Array.from(mapa.values());
  resultado.forEach(calcularValores);

  return resultado
    .map(pessoa => ({
      ...pessoa,
      depots: Array.from(pessoa.depots),
      quantidadeBeneficios: pessoa.opcoes.length + pessoa.vales.length
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
