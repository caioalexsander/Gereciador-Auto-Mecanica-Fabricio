export const formatarTelefone = (texto: string): string => {
  let numeros = texto.replace(/\D/g, '');

  // Adiciona DDD 31 quando não informado
  if (numeros.length <= 9) {
    numeros = '' + numeros;
  }

  // Limita a 11 dígitos (DDD + celular)
  numeros = numeros.slice(0, 11);

  const ddd = numeros.slice(0, 2);
  const telefone = numeros.slice(2);

  if (numeros.length <= 2) {
    return `(${numeros}`;
  }

  if (telefone.length <= 4) {
    return `(${ddd}) ${telefone}`;
  }

  if (telefone.length <= 8) {
    return `(${ddd}) ${telefone.slice(0, 4)}-${telefone.slice(4)}`;
  }

  return `(${ddd}) ${telefone.slice(0, 1)} ${telefone.slice(1, 5)}-${telefone.slice(5)}`;
};