import { describe, expect, it } from 'vitest';
import { parse1cExcelRows, parseSellOutRows } from '../utils/excelParser';

describe('1C Boutique sell-out Excel parsing', () => {
  it('handles sparse header rows without throwing and parses grouped 1C Boutique rows', () => {
    const sparseHeader: unknown[] = [];
    sparseHeader[0] = 'Номенклатура.Марка (бренд)';
    sparseHeader[3] = 'Количество';

    const rawRows: unknown[][] = [
      ['LUISA SPAGNOLI FW26-27 продажи на 30.11.2026'],
      sparseHeader,
      ['Номенклатура.Группа'],
      ['Артикул', 'Номенклатура, Характеристика', 'Ед. изм.', ''],
      ['LUISA SPAGNOLI', '', '', 5],
      ['Блуза LS', '', '', 5],
      ['LADULAS', 'Рубашка LS, M, 0813', 'шт', 2],
      ['LAMA', 'Блуза LS, 42, 0101', 'шт', 3],
      ['SOSPIRI', 'Жакет LS, 46, 3370', 'шт', ''],
      ['Итого', '', '', 5],
    ];

    const parsed = parseSellOutRows(rawRows);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toMatchObject({
      style: 'LADULAS',
      size: 'M',
      colour: '0813',
      colorPrefix: '813',
      qtySold: 2,
      silhouette: 'Рубашка LS',
    });
    expect(parsed[1]).toMatchObject({
      style: 'LAMA',
      size: '42',
      colour: '0101',
      colorPrefix: '101',
      qtySold: 3,
    });
    expect(parsed.reduce((s, r) => s + r.qtySold, 0)).toBe(5);
  });

  it('skips header and zero/empty quantity rows in parse1cExcelRows', () => {
    const rows: unknown[][] = [
      ['Артикул', 'Номенклатура, Характеристика', 'Ед. изм.', ''],
      ['NANNACARA', 'Брошь LS, U, 0002', 'шт', 1],
      ['SOSPIRI', 'Жакет LS, 46, 3370', 'шт', ''],
      ['Итого', '', '', 1],
    ];

    const converted = parse1cExcelRows(rows);
    expect(converted).toEqual([
      { Style: 'NANNACARA', Name: 'Брошь LS', Color: '0002', Size: 'U', Units: 1 },
    ]);
  });
});