export const initialNodes = [
  { id: 'india-gate', name: 'India Gate', lat: 28.6129, lng: 77.2295, district: 'Central Delhi' },
  { id: 'connaught-place', name: 'Connaught Place', lat: 28.6315, lng: 77.2167, district: 'New Delhi' },
  { id: 'rashtrapati-bhavan', name: 'Rashtrapati Bhavan', lat: 28.6143, lng: 77.1996, district: 'Central Delhi' },
  { id: 'karol-bagh', name: 'Karol Bagh', lat: 28.6514, lng: 77.1907, district: 'West Delhi' },
  { id: 'red-fort', name: 'Red Fort', lat: 28.6562, lng: 77.241, district: 'Old Delhi' },
  { id: 'pragati-maidan', name: 'Pragati Maidan', lat: 28.6234, lng: 77.2425, district: 'Central Delhi' },
  { id: 'lodhi-garden', name: 'Lodhi Garden', lat: 28.5931, lng: 77.2197, district: 'South Delhi' },
  { id: 'nizamuddin', name: 'Nizamuddin', lat: 28.5892, lng: 77.2507, district: 'South East Delhi' },
  { id: 'chandni-chowk', name: 'Chandni Chowk', lat: 28.6506, lng: 77.2303, district: 'Old Delhi' },
  { id: 'india-habitat', name: 'India Habitat Centre', lat: 28.5895, lng: 77.2253, district: 'South Delhi' },
]

export const initialRoads = [
  ['india-gate', 'connaught-place', 3.2], ['india-gate', 'pragati-maidan', 2.8],
  ['india-gate', 'lodhi-garden', 4.1], ['connaught-place', 'rashtrapati-bhavan', 3.7],
  ['connaught-place', 'karol-bagh', 5.4], ['connaught-place', 'red-fort', 4.8],
  ['connaught-place', 'pragati-maidan', 3.1], ['connaught-place', 'chandni-chowk', 3.9],
  ['rashtrapati-bhavan', 'karol-bagh', 4.6], ['rashtrapati-bhavan', 'lodhi-garden', 5.2],
  ['karol-bagh', 'red-fort', 7.1], ['red-fort', 'chandni-chowk', 1.5],
  ['red-fort', 'pragati-maidan', 6.2], ['pragati-maidan', 'nizamuddin', 4.3],
  ['pragati-maidan', 'lodhi-garden', 5.7], ['lodhi-garden', 'india-habitat', 1.8],
  ['lodhi-garden', 'nizamuddin', 4.6], ['nizamuddin', 'india-habitat', 3.2],
  ['chandni-chowk', 'karol-bagh', 6.1], ['india-gate', 'india-habitat', 3.6],
].map(([from, to, distance], index) => ({ id: `road-${index + 1}`, from, to, distance }))
