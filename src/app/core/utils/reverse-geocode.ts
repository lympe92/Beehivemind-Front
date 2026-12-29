/**
 * The name of the place at a point on the map: "Ashford, United Kingdom".
 *
 * Asked of OpenStreetMap's Nominatim, not of Google's Geocoder: Google answers
 * that one only for a project with billing switched on, and without it the
 * apiary form's Location stayed empty with no error on screen. Nominatim needs
 * no key; its terms are one request a second at most (here it is one per click
 * on the map) and that the site is named, which the browser's Referer does.
 *
 * A plain `fetch`, not HttpClient: the interceptors must neither send our
 * session to another host nor turn its failure into a toast. No answer is not
 * an error: the field simply stays as it is.
 */
const ENDPOINT = 'https://nominatim.openstreetmap.org/reverse';

export interface NominatimAddress {
  village?: string;
  town?: string;
  city?: string;
  municipality?: string;
  county?: string;
  state?: string;
  country?: string;
}

/** "Municipal Unit of Tripoli" is how the register says "Tripoli". */
const ADMIN_PREFIX = /^(?:The )?(?:Municipal (?:Unit|District)|Municipality|Regional Unit) of /;

export function placeName(address: NominatimAddress | null | undefined): string {
  if (!address) return '';

  const place = address.village ?? address.town ?? address.city ?? address.municipality ?? address.county ?? address.state;
  const parts = [place?.replace(ADMIN_PREFIX, ''), address.country].filter(Boolean);

  return parts.join(', ');
}

export async function reverseGeocode(lat: number, lng: number, signal?: AbortSignal): Promise<string> {
  const query = new URLSearchParams({
    format: 'jsonv2',
    lat: String(lat),
    lon: String(lng),
    zoom: '13',
    'accept-language': 'en',
  });

  try {
    const res = await fetch(`${ENDPOINT}?${query}`, { signal, credentials: 'omit' });
    if (!res.ok) return '';

    const body = (await res.json()) as { address?: NominatimAddress };

    return placeName(body.address);
  } catch {
    return '';
  }
}
