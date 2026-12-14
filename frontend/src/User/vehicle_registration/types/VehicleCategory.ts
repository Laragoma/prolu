export type VehicleCategoryId =
  | "cars"
  | "bikes"
  | "scooters"
  | "autos"
  | "buses"
  | "trucks";

export interface VehicleCategory {
  id: VehicleCategoryId;
  name: string;
  subtitle: string;
  image: string;
  folder: string;
  wheelCategory: string;
}