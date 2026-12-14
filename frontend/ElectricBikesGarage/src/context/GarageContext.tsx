import React, { createContext, useContext, useEffect, useState } from "react";
import {
  BikeDraft,
  BikeManufacturer,
  BikeModelSpec,
  SavedGarageBike,
} from "../types/bike";

const GARAGE_STORAGE_KEY = "evconnect_electric_bikes_garage_v1";
const DRAFT_STORAGE_KEY = "evconnect_electric_bike_draft_v1";

interface GarageContextValue {
  bikes: SavedGarageBike[];
  draft: BikeDraft | null;
  selectManufacturer: (manufacturer: BikeManufacturer) => void;
  selectModel: (manufacturer: BikeManufacturer, model: BikeModelSpec) => void;
  updateDraft: (updates: Partial<BikeDraft>) => void;
  clearDraft: () => void;
  addDraftToGarage: () => SavedGarageBike | null;
  updateBike: (id: string, updates: Partial<SavedGarageBike>) => void;
  deleteBike: (id: string) => void;
  setPrimaryBike: (id: string) => void;
  getBikeById: (id: string) => SavedGarageBike | undefined;
}

const GarageContext = createContext<GarageContextValue | undefined>(undefined);

export function GarageProvider({ children }: { children: React.ReactNode }) {
  const [bikes, setBikes] = useState<SavedGarageBike[]>(() => {
    try {
      const raw = localStorage.getItem(GARAGE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedGarageBike[]) : [];
    } catch {
      return [];
    }
  });

  const [draft, setDraft] = useState<BikeDraft | null>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BikeDraft) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(GARAGE_STORAGE_KEY, JSON.stringify(bikes));
    } catch {
      // Ignore storage quota issues
    }
  }, [bikes]);

  useEffect(() => {
    try {
      if (draft) {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } else {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [draft]);

  const selectManufacturer = (manufacturer: BikeManufacturer) => {
    setDraft((prev) => ({
      manufacturerId: manufacturer.id,
      manufacturerName: manufacturer.name,
      modelId: prev?.manufacturerId === manufacturer.id ? prev.modelId : "",
      modelName: prev?.manufacturerId === manufacturer.id ? prev.modelName : "",
      modelYear:
        prev?.manufacturerId === manufacturer.id ? prev.modelYear : "2026",
      batteryCapacityKwh:
        prev?.manufacturerId === manufacturer.id ? prev.batteryCapacityKwh : 0,
      batteryVariant:
        prev?.manufacturerId === manufacturer.id ? prev.batteryVariant : "",
      drivingRangeKm:
        prev?.manufacturerId === manufacturer.id ? prev.drivingRangeKm : 0,
      maxAcChargingKw:
        prev?.manufacturerId === manufacturer.id ? prev.maxAcChargingKw : null,
      maxDcChargingKw:
        prev?.manufacturerId === manufacturer.id ? prev.maxDcChargingKw : null,
      registrationNumber:
        prev?.manufacturerId === manufacturer.id
          ? prev.registrationNumber
          : "",
      acConnectorName:
        prev?.manufacturerId === manufacturer.id ? prev.acConnectorName : "",
      dcConnectorName:
        prev?.manufacturerId === manufacturer.id ? prev.dcConnectorName : null,
      adapterSupport:
        prev?.manufacturerId === manufacturer.id ? prev.adapterSupport : "",
      compatibleChargingInfo:
        prev?.manufacturerId === manufacturer.id
          ? prev.compatibleChargingInfo
          : "",
      imageSvg: prev?.manufacturerId === manufacturer.id ? prev.imageSvg : "",
    }));
  };

  const selectModel = (
    manufacturer: BikeManufacturer,
    model: BikeModelSpec
  ) => {
    setDraft((prev) => {
      const isSameModel = prev?.modelId === model.id;
      return {
        manufacturerId: manufacturer.id,
        manufacturerName: manufacturer.name,
        modelId: model.id,
        modelName: model.name,
        modelYear: isSameModel ? prev.modelYear : model.defaultYear,
        batteryCapacityKwh: isSameModel
          ? prev.batteryCapacityKwh
          : model.batteryCapacityKwh,
        batteryVariant: isSameModel
          ? prev.batteryVariant
          : model.batteryVariant,
        drivingRangeKm: isSameModel
          ? prev.drivingRangeKm
          : model.drivingRangeKm,
        maxAcChargingKw: isSameModel
          ? prev.maxAcChargingKw
          : model.maxAcChargingKw,
        maxDcChargingKw: isSameModel
          ? prev.maxDcChargingKw
          : model.maxDcChargingKw,
        registrationNumber: prev?.registrationNumber ?? "",
        acConnectorName: isSameModel
          ? prev.acConnectorName
          : model.acConnectorName,
        dcConnectorName: isSameModel
          ? prev.dcConnectorName
          : model.dcConnectorName,
        adapterSupport: isSameModel
          ? prev.adapterSupport
          : model.adapterSupport,
        compatibleChargingInfo: isSameModel
          ? prev.compatibleChargingInfo
          : model.compatibleChargingInfo,
        imageSvg: model.imageSvg,
      };
    });
  };

  const updateDraft = (updates: Partial<BikeDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...updates } : null));
  };

  const clearDraft = () => setDraft(null);

  const addDraftToGarage = (): SavedGarageBike | null => {
    if (!draft || !draft.modelId || !draft.registrationNumber.trim()) {
      return null;
    }

    const newBike: SavedGarageBike = {
      ...draft,
      registrationNumber: draft.registrationNumber.trim().toUpperCase(),
      id: `bike-${Date.now()}`,
      isPrimary: bikes.length === 0,
      addedAt: new Date().toISOString(),
    };

    setBikes((prev) => [newBike, ...prev]);
    setDraft(null);
    return newBike;
  };

  const updateBike = (id: string, updates: Partial<SavedGarageBike>) => {
    setBikes((prev) =>
      prev.map((bike) =>
        bike.id === id
          ? {
              ...bike,
              ...updates,
              registrationNumber: (
                updates.registrationNumber ?? bike.registrationNumber
              )
                .trim()
                .toUpperCase(),
            }
          : bike
      )
    );
  };

  const deleteBike = (id: string) => {
    setBikes((prev) => {
      const remaining = prev.filter((bike) => bike.id !== id);
      if (remaining.length > 0 && !remaining.some((b) => b.isPrimary)) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }
      return remaining;
    });
  };

  const setPrimaryBike = (id: string) => {
    setBikes((prev) =>
      prev.map((bike) => ({
        ...bike,
        isPrimary: bike.id === id,
      }))
    );
  };

  const getBikeById = (id: string) => bikes.find((b) => b.id === id);

  return (
    <GarageContext.Provider
      value={{
        bikes,
        draft,
        selectManufacturer,
        selectModel,
        updateDraft,
        clearDraft,
        addDraftToGarage,
        updateBike,
        deleteBike,
        setPrimaryBike,
        getBikeById,
      }}
    >
      {children}
    </GarageContext.Provider>
  );
}

export function useGarage() {
  const ctx = useContext(GarageContext);
  if (!ctx) {
    throw new Error("useGarage must be used within a GarageProvider");
  }
  return ctx;
}