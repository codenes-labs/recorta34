import { describe, expect, it } from 'vitest';
import { DEFAULT_COUNT, PHOTO_COUNTS, PRINT, photoPositions } from './photo-print';

describe('Regras de impressão 3x4', () => {
  it('oferece somente as quantidades solicitadas, com padrão 6', () => {
    expect(PHOTO_COUNTS).toEqual([1, 2, 4, 6, 8, 12, 15, 20]);
    expect(DEFAULT_COUNT).toBe(6);
    expect(() => photoPositions(3)).toThrow();
  });
  it('usa fotos de exatamente 30 x 40 mm', () => {
    for (const photo of photoPositions(20)) { expect(photo.width).toBe(30); expect(photo.height).toBe(40); }
  });
  it('usa margem de 10 mm e espaçamento de 2 mm, quebrando a linha após seis fotos', () => {
    const positions = photoPositions(8);
    expect(positions[0]).toEqual({ x: 10, y: 10, width: 30, height: 40 });
    expect(positions[1]?.x).toBe(42);
    expect(positions[5]?.x).toBe(170);
    expect(positions[6]).toEqual({ x: 10, y: 52, width: 30, height: 40 });
  });
  it('acomoda 20 fotos dentro do A4 de 210 x 297 mm', () => {
    expect(PRINT.paperWidth).toBe(210); expect(PRINT.paperHeight).toBe(297);
    const photos = photoPositions(20); expect(photos).toHaveLength(20);
    for (const photo of photos) { expect(photo.x + photo.width).toBeLessThanOrEqual(200); expect(photo.y + photo.height).toBeLessThanOrEqual(287); }
  });
  it('exporta ao menos 354 x 472 pixels e 300 DPI', () => {
    expect(PRINT.pixelWidth).toBeGreaterThanOrEqual(354); expect(PRINT.pixelHeight).toBeGreaterThanOrEqual(472);
    expect(PRINT.pixelWidth / (30 / 25.4)).toBeGreaterThanOrEqual(300);
    expect(PRINT.pixelHeight / (40 / 25.4)).toBeGreaterThanOrEqual(300);
    expect(PRINT.pixelWidth / PRINT.pixelHeight).toBe(3 / 4);
  });
});
