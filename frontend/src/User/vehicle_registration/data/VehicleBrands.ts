import type { Brand, VehicleCategoryId } from "../types/VehicleBrand";

// Manufacturer logos
const BRAND_LOGOS = {
  tata: require("../../../../assets/vehicle_catalogue/vehicle_company_logos/tata_logo.jpg"),

  mg: require("../../../../assets/vehicle_catalogue/vehicle_company_logos/mg_logo.jpg"),

  mahindra: require("../../../../assets/vehicle_catalogue/vehicle_company_logos/mahindra_logo.jpg"),
};

// Manufacturer catalogue by vehicle category
export const vehicleBrandsByCategory: Record<
  VehicleCategoryId,
  Brand[]
> = {
  cars: [
    { id: "mg", name: "MG", mark: "MG", logo: BRAND_LOGOS.mg },
    { id: "mahindra", name: "Mahindra", mark: "M", logo: BRAND_LOGOS.mahindra },
    { id: "tata", name: "Tata", mark: "T", logo: BRAND_LOGOS.tata },
  ],

  bikes: [
    { id: "raptee", name: "Raptee", mark: "R" },
    { id: "ultraviolette", name: "Ultraviolette", mark: "UV" },
  ],

  scooters: [
    { id: "ather", name: "Ather", mark: "A" },
  ],

  autos: [
    { id: "bajaj", name: "Bajaj", mark: "B" },
    { id: "mahindra", name: "Mahindra", mark: "M", logo: BRAND_LOGOS.mahindra },
  ],

  buses: [
    { id: "jbm", name: "JBM Auto", mark: "JBM" },
    { id: "olectra", name: "Olectra", mark: "O" },
    { id: "tata", name: "Tata", mark: "T", logo: BRAND_LOGOS.tata },
  ],

  trucks: [
    { id: "ashok-leyland", name: "Ashok Leyland", mark: "AL" },
    { id: "eicher", name: "Eicher", mark: "E" },
    { id: "tata", name: "Tata", mark: "T", logo: BRAND_LOGOS.tata },
  ],
};