import { placeName } from './reverse-geocode';

describe('placeName', () => {
  it('names the smallest place and the country', () => {
    expect(placeName({ village: 'Stanton-in-Peak', city: 'Derbyshire Dales', county: 'Derbyshire', country: 'United Kingdom' }))
      .toBe('Stanton-in-Peak, United Kingdom');
    expect(placeName({ town: 'Ashford', county: 'Kent', country: 'United Kingdom' })).toBe('Ashford, United Kingdom');
    expect(placeName({ city: 'Bend', state: 'Oregon', country: 'United States' })).toBe('Bend, United States');
  });

  it('drops the register\'s words for a municipality', () => {
    expect(placeName({ city: 'Municipal Unit of Tripoli', country: 'Greece' })).toBe('Tripoli, Greece');
    expect(placeName({ municipality: 'Municipality of Thiva', country: 'Greece' })).toBe('Thiva, Greece');
  });

  it('falls back to the county, then the state', () => {
    expect(placeName({ county: 'County Tipperary', country: 'Ireland' })).toBe('County Tipperary, Ireland');
    expect(placeName({ state: 'Auckland', country: 'New Zealand' })).toBe('Auckland, New Zealand');
  });

  it('is empty when there is nothing to name', () => {
    expect(placeName(undefined)).toBe('');
    expect(placeName({})).toBe('');
    expect(placeName({ country: 'Greece' })).toBe('Greece');
  });
});
