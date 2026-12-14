import type { ImageSourcePropType } from "react-native";

import type { VehicleCategoryId } from "../types/VehicleCategory";

export const vehicleCategoryImages: Record<
  VehicleCategoryId,
  ImageSourcePropType
> = {
  cars: require("../../../../assets/vehicle_catalogue/vehicle_types/car.jpg"),
  bikes: require("../../../../assets/vehicle_catalogue/vehicle_types/bike.jpg"),
  scooters: require("../../../../assets/vehicle_catalogue/vehicle_types/scooter.jpg"),
  autos: require("../../../../assets/vehicle_catalogue/vehicle_types/auto.jpg"),
  buses: require("../../../../assets/vehicle_catalogue/vehicle_types/bus.jpg"),
  trucks: require("../../../../assets/vehicle_catalogue/vehicle_types/trucks.jpg"),
};