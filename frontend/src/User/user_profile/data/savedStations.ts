import { listSavedStations, setStationSaved } from "../../../services/api/evFeatures";

export async function getSavedStations(): Promise<any[]> {
  return (await listSavedStations()).map((s) => ({
    id: String(s.dbId),
    name: s.name,
    address: s.location,
    rating: s.reviewCount ? s.rating : null,
  }));
}

export async function saveStation(station: any): Promise<void> {
  await setStationSaved(Number(station.id), true);
}

export async function removeSavedStation(id: string | number): Promise<void> {
  await setStationSaved(Number(id), false);
}

export async function isStationSaved(id: string | number): Promise<boolean> {
  return (await listSavedStations()).some((s) => String(s.dbId) === String(id));
}
