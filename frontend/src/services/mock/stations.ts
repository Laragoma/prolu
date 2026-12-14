export type ChargingStation = { id: string; name: string; address: string; powerKw: number; available: boolean; rating: number };
export const mockStations: ChargingStation[] = [
 { id: 'st-01', name: 'Green Charge Hub', address: 'Sector 29, Gurugram', powerKw: 60, available: true, rating: 4.7 },
 { id: 'st-02', name: 'Rapid EV Point', address: 'Golf Course Road, Gurugram', powerKw: 120, available: true, rating: 4.8 },
 { id: 'st-03', name: 'City Charging Plaza', address: 'Cyber City, Gurugram', powerKw: 22, available: false, rating: 4.4 },
];
