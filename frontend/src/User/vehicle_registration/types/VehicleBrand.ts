import type { ImageSourcePropType } from "react-native";

import type { VehicleCategoryId } from "./VehicleCategory";

export interface Brand {
  id: string;
  name: string;
  logo?: ImageSourcePropType;
  mark: string;
}

export type { VehicleCategoryId };