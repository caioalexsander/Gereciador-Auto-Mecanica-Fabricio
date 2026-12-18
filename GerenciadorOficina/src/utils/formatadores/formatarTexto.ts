export const formatarTexto = (texto: string): string => {
  return texto
    .toLowerCase()
    .replace(/(^|\s)\S/g, (letra) => letra.toUpperCase());
};