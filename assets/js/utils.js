export const $ = id => document.getElementById(id);

export const texto = valor => String(valor ?? '').trim();

export const dinheiro = valor => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
}).format(Number(valor) || 0);

export const chaveNome = valor => texto(valor)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/\s+/g, ' ')
  .toLocaleUpperCase('pt-BR');

export const numero = valor => {
  if (typeof valor === 'number') return valor;
  if (valor == null || valor === '') return 0;

  const bruto = String(valor).trim().replace(/R\$/g, '').replace(/\s/g, '');
  return bruto.includes(',')
    ? Number(bruto.replace(/\./g, '').replace(',', '.')) || 0
    : Number(bruto) || 0;
};

export function elemento(tag, classe, conteudo) {
  const node = document.createElement(tag);
  if (classe) node.className = classe;
  if (conteudo !== undefined) node.textContent = conteudo;
  return node;
}
