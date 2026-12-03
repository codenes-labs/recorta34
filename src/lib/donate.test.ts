import { describe, expect, it } from "vitest";
import { buildPixPayload, crc16, DONATE, isDonateEnabled, parseAmount } from "./donate";

describe("crc16", () => {
  it("bate com o vetor padrão CCITT-FALSE", () => {
    expect(crc16("123456789")).toBe("29B1");
  });
});

describe("buildPixPayload", () => {
  const key = "de504c61-78fa-4f20-824b-ddf541131f01";
  const payload = buildPixPayload({ key, name: "Fulano de Tal", city: "Sao Paulo" });

  it("traz o formato BR Code estático com a chave", () => {
    expect(payload.startsWith("000201")).toBe(true);
    expect(payload).toContain("br.gov.bcb.pix");
    expect(payload).toContain(key);
    expect(payload).toContain("5802BR");
  });

  it("termina com o CRC correto dos demais campos", () => {
    const body = payload.slice(0, -4);
    expect(body.endsWith("6304")).toBe(true);
    expect(payload.slice(-4)).toBe(crc16(body));
  });

  it("remove acentos e limita o tamanho do nome e da cidade", () => {
    const text = buildPixPayload({
      key,
      name: "José da Conceição Muito Longo Nome Completo",
      city: "São Paulo do Norte Distante",
    });
    expect(text).toContain("Jose da Conceicao");
    expect(text).not.toMatch(/[^\x20-\x7E]/);
    expect(text).toContain("59" + "25");
    expect(text).toContain("60" + "15");
  });
});

describe("configuração", () => {
  it("fica desligada sem chave ou sem nome do titular", () => {
    expect(isDonateEnabled({ ...DONATE, pixKey: "" })).toBe(false);
    expect(isDonateEnabled({ ...DONATE, receiverName: "" })).toBe(false);
  });

  it("a configuração publicada está ligada e gera um Pix válido", () => {
    expect(isDonateEnabled(DONATE)).toBe(true);
    const text = buildPixPayload({
      key: DONATE.pixKey,
      name: DONATE.receiverName,
      city: DONATE.city,
    });
    expect(text.slice(-4)).toBe(crc16(text.slice(0, -4)));
  });
});

describe("valor da doação", () => {
  const key = "de504c61-78fa-4f20-824b-ddf541131f01";

  it("inclui o valor no Pix com duas casas e CRC correto", () => {
    const text = buildPixPayload({ key, name: "Fulano", city: "Fortaleza", amount: 10 });
    expect(text).toContain("540510.00");
    expect(text.slice(-4)).toBe(crc16(text.slice(0, -4)));
  });

  it("sem valor, o campo de valor não existe (a pessoa escolhe no banco)", () => {
    const text = buildPixPayload({ key, name: "Fulano", city: "Fortaleza" });
    expect(text).not.toContain("5405");
  });

  it("aceita vírgula ou ponto e arredonda para centavos", () => {
    expect(parseAmount("5")).toBe(5);
    expect(parseAmount("5,5")).toBe(5.5);
    expect(parseAmount(" 12.346 ")).toBe(12.35);
  });

  it("rejeita vazio, texto, zero, negativo e valores absurdos", () => {
    for (const text of ["", "abc", "0", "-3", "0,5", "100000"])
      expect(parseAmount(text)).toBeNull();
  });
});
