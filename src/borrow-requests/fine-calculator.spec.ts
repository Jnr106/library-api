
import { describe, expect, it } from 'vitest';
import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const dueDate = new Date('2026-11-20T00:00:00.000Z');

  it('should return 0 when a book is returned on time', () => {
    const returnDate = new Date('2026-11-20T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('should calculate a fine when a book is returned late', () => {
    const returnDate = new Date('2026-11-22T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(20);
  });
});
