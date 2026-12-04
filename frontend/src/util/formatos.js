// "2026-12-17" → "17/12/2026". Sem new Date(): evita o deslocamento de fuso (UTC → -03:00).
export const formatarData = (iso) => (iso ? iso.split("-").reverse().join("/") : "");

export const nomesAutores = (autores) => autores.map((autor) => autor.nome).join(", ");

export const ROTULO_PERFIL = { leitor: "Leitor", admin: "Admin", superadmin: "Superadmin" };

export function situacaoEmprestimo(emprestimo) {
  if (emprestimo.data_devolucao) return { rotulo: "Devolvido", tom: "neutro" };
  if (emprestimo.em_atraso) return { rotulo: "Em atraso", tom: "perigo" };
  return { rotulo: "No prazo", tom: "sucesso" };
}

const paraDiaUtc = (iso) => {
  const [ano, mes, dia] = iso.split("-").map(Number);
  return Date.UTC(ano, mes - 1, dia);
};

const hojeUtc = () => {
  const agora = new Date();
  return Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate());
};

/** Dias de hoje até a data (negativo = já passou). */
export const diasAte = (iso) => Math.round((paraDiaUtc(iso) - hojeUtc()) / 86_400_000);

/** Fração do prazo já usada (0 a 1+). */
export const fracaoDoPrazo = (inicio, fim) =>
  (hojeUtc() - paraDiaUtc(inicio)) / Math.max(1, paraDiaUtc(fim) - paraDiaUtc(inicio));
