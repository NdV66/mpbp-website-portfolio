/**
 * Where visitors can find us. Not translated, so it lives here and not in the i18n dictionaries.
 * The display address in the footer and the visit section comes from the dictionaries; these are
 * the full postal addresses the directions links search for.
 */
export const postalAddresses = {
  showroom: { street: 'Hennerton Golf Club', town: 'Wargrave', postcode: 'RG10 8LT' },
  workshop: { street: 'Example Farm, High Road', town: 'Exampleton', postcode: 'RG1 1AA' },
  /** The workshop has a second address, which is also the registered office. */
  workshopSecond: { street: 'Second Farm, High Road', town: 'Exampleton', postcode: 'RG1 1AB' },
} as const;

type Place = keyof typeof postalAddresses;

const oneLine = (place: Place) => {
  const { street, town, postcode } = postalAddresses[place];
  return `${street}, ${town}, ${postcode}`;
};

export const locations = {
  showroom: oneLine('showroom'),
  workshop: oneLine('workshop'),
  workshopSecond: oneLine('workshopSecond'),
} as const;

/** A plain Google Maps link: it opens the route planner at the address. Nothing loads until it is clicked. */
export function directionsHref(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}
