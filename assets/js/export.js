import { texto } from './utils.js';

function dadosDaTabela(pessoa) {
  const opcoes = [...new Set(pessoa.opcoes.map(item => texto(item.opcao)).filter(Boolean))];
  const tipos = [...new Set([
    ...pessoa.opcoes.map(item => item.tipo),
    ...pessoa.vales.map(item => item.solic || item.tipo)
  ].filter(Boolean))];

  return {
    cadastro: pessoa.cad || '—',
    colaborador: pessoa.nome,
    depot: pessoa.depots.join(', ') || '—',
    opcao: opcoes.length ? opcoes.join(' | ') : '—',
    beneficios: tipos.length > 4
      ? `${tipos.slice(0, 4).join(' | ')} | +${tipos.length - 4}`
      : tipos.join(' | ') || '—',
    operadora: pessoa.operadoras.join(', ') || '—',
    va: Number(pessoa.soma.va) || 0,
    vr: Number(pessoa.soma.vr) || 0,
    total: Number(pessoa.soma.total) || 0
  };
}

function dataDaExportacao() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function exportarParaExcel(lista) {
  if (!lista.length) {
    return { mensagem: 'Nenhum colaborador encontrado para exportar.' };
  }

  if (typeof XLSX === 'undefined') {
    return { mensagem: 'A biblioteca de exportação Excel não carregou. Verifique sua conexão com a internet.' };
  }

  const linhas = lista.map(pessoa => {
    const dados = dadosDaTabela(pessoa);
    return {
      Cadastro: dados.cadastro,
      Colaborador: dados.colaborador,
      DEPOT: dados.depot,
      'Operadora de Transporte': dados.operadora,
      Opção: dados.opcao,
      Benefícios: dados.beneficios,
      VA: dados.va,
      VR: dados.vr,
      'Total consolidado': dados.total
    };
  });

  const planilha = XLSX.utils.json_to_sheet(linhas);
  planilha['!cols'] = [
    { wch: 12 }, { wch: 34 }, { wch: 16 }, { wch: 28 }, { wch: 32 },
    { wch: 42 }, { wch: 16 }, { wch: 16 }, { wch: 20 }
  ];

  const intervalo = XLSX.utils.decode_range(planilha['!ref']);
  for (let linha = intervalo.s.r + 1; linha <= intervalo.e.r; linha += 1) {
    for (const coluna of [6, 7, 8]) {
      const celula = planilha[XLSX.utils.encode_cell({ r: linha, c: coluna })];
      if (celula) celula.z = 'R$ #,##0.00';
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, planilha, 'Colaboradores');
  XLSX.writeFile(workbook, `consulta-beneficios-${dataDaExportacao()}.xlsx`);

  return { mensagem: `${lista.length} colaborador(es) exportado(s) para Excel.` };
}
