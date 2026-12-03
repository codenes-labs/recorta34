/**
 * Apoio por Pix (SPEC-09). Módulo puro, sem DOM: monta o "copia e cola" (BR Code estático).
 * Nada sai do aparelho: o QR é gerado no navegador a partir da chave configurada abaixo.
 */

export type DonateConfig = {
  /** Chave Pix (ex.: aleatória). Vazia = bloco de apoio fica oculto. */
  pixKey: string;
  /** Nome do titular como aparece no app do banco de quem paga. */
  receiverName: string;
  /** Cidade do titular (até 15 caracteres, sem acento). */
  city: string;
  /** Crédito do produto. */
  creditName: string;
  creditUrl: string;
};

/** Preencher aqui quando houver a chave Pix. Enquanto `pixKey` estiver vazio, o apoio não aparece. */
export const DONATE: DonateConfig = {
  pixKey: "de504c61-78fa-4f20-824b-ddf541131f01",
  receiverName: "Wesley Nunes Lima",
  city: "Limoeiro Norte",
  creditName: "Codenes",
  creditUrl: "https://codenes.com.br",
};

export function isDonateEnabled(config: DonateConfig): boolean {
  return config.pixKey.trim() !== "" && config.receiverName.trim() !== "";
}

/** CRC16/CCITT-FALSE (poly 0x1021, init 0xFFFF), em hexadecimal maiúsculo com 4 dígitos. */
export function crc16(text: string): string {
  let crc = 0xffff;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function field(id: string, value: string): string {
  return `${id}${String(value.length).padStart(2, "0")}${value}`;
}

function plain(text: string, max: number): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .trim()
    .slice(0, max)
    .trim();
}

export const AMOUNT_MIN = 1;
export const AMOUNT_MAX = 10_000;
/** Valores sugeridos no diálogo de apoio, em reais. */
export const AMOUNT_PRESETS = [5, 10, 20] as const;

/** Lê um valor digitado ("5", "5,50", "5.5"); devolve null se inválido ou fora de 1 a 10.000. */
export function parseAmount(text: string): number | null {
  const value = Number(text.trim().replace(",", "."));
  if (!Number.isFinite(value)) return null;
  const cents = Math.round(value * 100) / 100;
  return cents >= AMOUNT_MIN && cents <= AMOUNT_MAX ? cents : null;
}

/** Pix copia e cola estático. Sem `amount`, a pessoa escolhe quanto doar no banco. */
export function buildPixPayload(input: {
  key: string;
  name: string;
  city: string;
  amount?: number;
}): string {
  const account = field("00", "br.gov.bcb.pix") + field("01", input.key.trim());
  const body =
    field("00", "01") +
    field("01", "11") +
    field("26", account) +
    field("52", "0000") +
    field("53", "986") +
    (input.amount ? field("54", input.amount.toFixed(2)) : "") +
    field("58", "BR") +
    field("59", plain(input.name, 25)) +
    field("60", plain(input.city || "Brasil", 15)) +
    field("62", field("05", "***")) +
    "6304";
  return body + crc16(body);
}
