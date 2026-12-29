import { state } from './state.js';
import { consolidar } from './business.js';
import { lerWorkbook } from './excel.js';
import { atualizarFiltros, aplicarFiltros } from './filters.js';
import { $ } from './utils.js';
import { atualizarIndicadores, renderizar } from './ui.js';
import { exportarParaExcel } from './export.js';

async function importar() {
  const opcoesFile = $('arquivoOpcoes').files[0];
  const valesFile = $('arquivoVales').files[0];

  if (!opcoesFile || !valesFile) {
    $('status').textContent = 'Selecione os dois arquivos antes de processar.';
    return;
  }
  if (typeof XLSX === 'undefined') {
    $('status').textContent = 'A biblioteca de leitura Excel não carregou. Verifique sua conexão com a internet.';
    return;
  }

  try {
    $('status').textContent = 'Lendo e cruzando os arquivos...';
    const [opcoesWorkbook, valesWorkbook] = await Promise.all([
      lerWorkbook(opcoesFile),
      lerWorkbook(valesFile)
    ]);

    state.colaboradores = consolidar(opcoesWorkbook, valesWorkbook);
    atualizarFiltros();
    renderizar(state.colaboradores);
    atualizarIndicadores();
    $('status').textContent = `Processamento concluído: ${state.colaboradores.length} colaboradores agrupados.`;
  } catch (error) {
    console.error(error);
    $('status').textContent = `Não foi possível processar: ${error.message}. Confira se o segundo arquivo foi salvo novamente pelo Excel no formato .xlsx.`;
  }
}

function limparFiltros() {
  ['fNome', 'fDepot', 'fOperadora', 'fOpcao', 'fTipo', 'fSolic'].forEach(id => { $(id).value = ''; });
  renderizar(state.colaboradores);
  atualizarIndicadores();
}

export function inicializarEventos() {
  $('btnImportar').addEventListener('click', importar);
  $('btnLimpar').addEventListener('click', limparFiltros);
  $('btnExportar').addEventListener('click', () => {
    const lista = aplicarFiltros();
    const resultado = exportarParaExcel(lista);
    $('status').textContent = resultado.mensagem;
  });

  ['fNome', 'fDepot', 'fOperadora', 'fOpcao', 'fTipo', 'fSolic'].forEach(id => {
    $(id).addEventListener(id === 'fNome' ? 'input' : 'change', () => {
      const lista = aplicarFiltros();
      renderizar(lista);
      atualizarIndicadores(lista);
    });
  });

  $('fechar').addEventListener('click', () => {
    $('modal').classList.remove('open');
    $('modal').setAttribute('aria-hidden', 'true');
  });
  $('modal').addEventListener('click', event => {
    if (event.target === $('modal')) $('fechar').click();
  });
}
