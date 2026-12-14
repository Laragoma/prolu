export interface BikeManufacturer {
  id: string;
  name: string;
  country: string;
  logoSvg: string;
  tagline: string;
}

export interface BikeModelSpec {
  id: string;
  manufacturerId: string;
  name: string;
  category: string;
  defaultYear: string;
  batteryCapacityKwh: number;
  batteryVariant: string;
  drivingRangeKm: number;
  maxAcChargingKw: number | null; // null if not applicable
  maxDcChargingKw: number | null; // null if DC fast charging is not supported
  acConnectorName: string;
  dcConnectorName: string | null; // null -> display "Not Supported"
  adapterSupport: string;
  compatibleChargingInfo: string;
  imageSvg: string;
}

export interface BikeDraft {
  manufacturerId: string;
  manufacturerName: string;
  modelId: string;
  modelName: string;
  modelYear: string;
  batteryCapacityKwh: number;
  batteryVariant: string;
  drivingRangeKm: number;
  maxAcChargingKw: number | null;
  maxDcChargingKw: number | null;
  registrationNumber: string;
  acConnectorName: string;
  dcConnectorName: string | null;
  adapterSupport: string;
  compatibleChargingInfo: string;
  imageSvg: string;
}

export interface SavedGarageBike extends BikeDraft {
  id: string;
  isPrimary: boolean;
  addedAt: string;
}