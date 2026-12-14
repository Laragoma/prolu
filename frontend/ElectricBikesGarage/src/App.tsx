import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { GarageProvider } from "./context/GarageContext";
import ChooseManufacturerPage from "./pages/ChooseManufacturerPage";
import SelectModelPage from "./pages/SelectModelPage";
import BikeDetailsPage from "./pages/BikeDetailsPage";
import ChargingCompatibilityPage from "./pages/ChargingCompatibilityPage";
import MyGaragePage from "./pages/MyGaragePage";
import VehicleDetailsViewPage from "./pages/VehicleDetailsViewPage";
import EditVehiclePage from "./pages/EditVehiclePage";

export default function App() {
  return (
    <GarageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ChooseManufacturerPage />} />
          <Route path="/select-model" element={<SelectModelPage />} />
          <Route path="/vehicle-details" element={<BikeDetailsPage />} />
          <Route
            path="/charging-compatibility"
            element={<ChargingCompatibilityPage />}
          />
          <Route path="/garage" element={<MyGaragePage />} />
          <Route path="/garage/:id" element={<VehicleDetailsViewPage />} />
          <Route path="/garage/:id/edit" element={<EditVehiclePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </GarageProvider>
  );
}