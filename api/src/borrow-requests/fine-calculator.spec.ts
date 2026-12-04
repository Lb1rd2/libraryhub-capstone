import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-10T12:00:00Z');

  it('returns 0 when the book is returned on time', () => {
    const returnDate = new Date('2026-01-09T12:00:00Z');
    expect(calculateFine(dueDate, returnDate, 50)).toBe(0);
  });

  it('charges per day when the book is returned late', () => {
    const returnDate = new Date('2026-01-13T12:00:00Z');
    expect(calculateFine(dueDate, returnDate, 50)).toBe(150);
  });

  it('counts a part of a day as a full day', () => {
    const returnDate = new Date('2026-01-10T18:00:00Z');
    expect(calculateFine(dueDate, returnDate, 50)).toBe(50);
  });
});