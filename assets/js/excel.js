import { chaveNome, texto } from './utils.js';

export function lerWorkbook(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = event => {
      try {
        resolve(XLSX.read(event.target.result, { type: 'array', cellDates: true }));
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsArrayBuffer(file);
  });
}

export function rowsDaAba(workbook, nome) {
  const sheet = workbook.Sheets[nome];
  return sheet ? XLSX.utils.sheet_to_json(sheet, { defval: '', raw: true }) : [];
}

export function valorCampo(row, nomes) {
  const wanted = nomes.map(chaveNome);
  const key = Object.keys(row).find(item => wanted.includes(chaveNome(item)));
  return key === undefined ? '' : row[key];
}

export function obterOuCriar(mapa, { cad, nome, depot = '' }) {
  const cadastro = texto(cad);
  const id = cadastro ? `CAD:${cadastro}` : `NOME:${chaveNome(nome)}`;

  if (!mapa.has(id)) {
    mapa.set(id, {
      id,
      cad: cadastro,
      nome: texto(nome),
      depots: new Set(),
      opcoes: [],
      vales: [],
      soma: { qtd: 0, total: 0, empresa: 0, colab: 0 }
    });
  }

  const pessoa = mapa.get(id);
  if (!pessoa.nome && nome) pessoa.nome = texto(nome);
  if (depot) pessoa.depots.add(texto(depot));
  return pessoa;
}
