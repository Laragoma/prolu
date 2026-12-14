
export interface VehicleModel {
  id: string;
  name: string;
  image: string;
}

export interface ManufacturerModelCatalog {
  manufacturerId: string;
  manufacturerName: string;
  vehicleType: string;
  models: VehicleModel[];
}
