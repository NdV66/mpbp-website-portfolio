import { describe, expect, it } from 'vitest';
import { directionsHref, locations } from './locations';

describe('directionsHref', () => {
  it('points the Google Maps route planner at the encoded address', () => {
    expect(directionsHref('Example Farm, High Road, Exampleton, RG1 1AA')).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=Example%20Farm%2C%20High%20Road%2C%20Exampleton%2C%20RG1%201AA',
    );
  });

  it('has an address for the showroom and the workshop', () => {
    expect(locations.showroom).toContain('RG10 8LT');
    expect(locations.workshop).toContain('RG1 1AA');
  });

  it('has a second workshop address at Second Farm', () => {
    expect(locations.workshopSecond).toBe('Second Farm, High Road, Exampleton, RG1 1AB');
  });
});
