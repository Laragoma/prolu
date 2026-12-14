import vehicleTypesData from "../../../../assets/vehicle_catalogue/vehicle_types/vehicle-types.json";

import type { VehicleCategory } from "../types/VehicleCategory";

export const vehicleCategories =
  vehicleTypesData.vehicleTypes as VehicleCategory[];