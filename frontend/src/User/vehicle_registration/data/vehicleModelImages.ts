
import type { ImageSourcePropType } from "react-native";

type VehicleModelImageMap = Record<
  string,
  Record<string, Record<string, ImageSourcePropType>>
>;

export const vehicleModelImages: VehicleModelImageMap = {
  // ========================================
  // CARS
  // ========================================
  cars: {
    tata: {
      "curvv_ev.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/Tata/curvv_ev.jpg"),
      "nexon_ev.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/Tata/nexon_ev.jpg"),
      "punch_ev.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/Tata/punch_ev.jpg"),
    },

    mg: {
      "mg_4ev.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/MG/mg_4ev.jpg"),
      "mg_cometev.webp": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/MG/mg_cometev.webp"),
      "mg_cyberster.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/MG/mg_cyberster.jpg"),
    },

    mahindra: {
      "Mahindra_be6.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/Mahindra/Mahindra_be6.jpg"),
      "mahindra_xuv400.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/Mahindra/mahindra_xuv400.jpg"),
      "maindra_xev.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/Mahindra/maindra_xev.jpg"),
    },
  },

  // ========================================
  // BIKES
  // ========================================
  bikes: {
    raptee: {
      "raptee_t30.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Bikes/raptee_t30.jpg"),
    },

    ultraviolette: {
      "ultravoilette_f77.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Bikes/ultravoilette_f77.jpg"),
    },
  },

  // ========================================
  // SCOOTERS
  // ========================================
  scooters: {
    ather: {
      "ather_450s.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Scooters/ather/ather_450s.jpg"),
      "ather_450x.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Scooters/ather/ather_450x.jpg"),
      "ather_rizta.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Scooters/ather/ather_rizta.jpg"),
    },
  },

  // ========================================
  // AUTOS
  // ========================================
  autos: {
    bajaj: {
      "bajaj_gogo.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Autos/bajaj/bajaj_gogo.jpg"),
    },

    mahindra: {
      "mahindra_treo.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Autos/mahindra/mahindra_treo.jpg"),
    },
  },

  // ========================================
  // BUSES
  // ========================================
  buses: {
    jbm: {
      "jbm_ecolife.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Buses/jbm/jbm_ecolife.jpg"),
    },

    olectra: {
      "olectra_ix.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Buses/olectra/olectra_ix.jpg"),
    },

    tata: {
      "tata-starbus-ev-412.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Buses/tata/tata-starbus-ev-412.jpg"),
    },
  },

  // ========================================
  // TRUCKS
  // ========================================
  trucks: {
    "ashok leyland": {
      "ashokleyland_dost.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Trucks/ashok leyland/ashokleyland_dost.jpg"),
    },

    eicher: {
      "eicher_pro_x.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Trucks/eicher/eicher_pro_x.jpg"),
    },

    tata: {
      "tata_ace_1000.jpg": require("../../../../assets/vehicle_catalogue/vehicle_type_companies/Trucks/tata/tata_ace_1000.jpg"),
    },
  },
};
