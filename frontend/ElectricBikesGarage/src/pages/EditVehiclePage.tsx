import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check } from "lucide-react";
import MobileShell from "../components/MobileShell";
import { useGarage } from "../context/GarageContext";

export default function EditVehiclePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getBikeById, updateBike } = useGarage();

  const bike = id ? getBikeById(id) : undefined;

  const [modelYear, setModelYear] = useState("");
  const [batteryVariant, setBatteryVariant] = useState("");
  const [batteryCapacityKwh, setBatteryCapacityKwh] = useState("");
  const [drivingRangeKm, setDrivingRangeKm] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [adapterSupport, setAdapterSupport] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (bike) {
      setModelYear(bike.modelYear);
      setBatteryVariant(bike.batteryVariant);
      setBatteryCapacityKwh(String(bike.batteryCapacityKwh));
      setDrivingRangeKm(String(bike.drivingRangeKm));
      setRegistrationNumber(bike.registrationNumber);
      setAdapterSupport(bike.adapterSupport);
    }
  }, [bike]);

  if (!bike) {
    return (
      <MobileShell title="Edit Vehicle" onBack={() => navigate("/garage")}>
        <div className="eb-empty-garage">
          <h3>Bike Not Found</h3>
          <button
            type="button"
            className="eb-btn-primary"
            onClick={() => navigate("/garage")}
          >
            Back to My Garage
          </button>
        </div>
      </MobileShell>
    );
  }

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedReg = registrationNumber.trim().toUpperCase();
    const parsedBattery = parseFloat(batteryCapacityKwh);
    const parsedRange = parseInt(drivingRangeKm, 10);

    if (!trimmedReg) {
      setError("Vehicle Registration Number cannot be empty.");
      return;
    }
    if (!modelYear.trim()) {
      setError("Model Year is required.");
      return;
    }
    if (Number.isNaN(parsedBattery) || parsedBattery <= 0) {
      setError("Enter a valid Battery Capacity (kWh).");
      return;
    }
    if (Number.isNaN(parsedRange) || parsedRange <= 0) {
      setError("Enter a valid Driving Range (km).");
      return;
    }

    updateBike(bike.id, {
      modelYear: modelYear.trim(),
      batteryVariant: batteryVariant.trim() || bike.batteryVariant,
      batteryCapacityKwh: parsedBattery,
      drivingRangeKm: parsedRange,
      registrationNumber: trimmedReg,
      adapterSupport: adapterSupport.trim() || bike.adapterSupport,
    });

    navigate(`/garage/${bike.id}`, { replace: true });
  };

  return (
    <MobileShell
      title="Edit Vehicle"
      subtitle={`${bike.manufacturerName} ${bike.modelName}`}
      onBack={() => navigate(`/garage/${bike.id}`)}
      footer={
        <button
          type="submit"
          form="edit-bike-form"
          className="eb-btn-primary"
        >
          <span>SAVE CHANGES</span>
          <Check size={18} />
        </button>
      }
    >
      <div className="eb-selected-banner">
        <img src={bike.imageSvg} alt={bike.modelName} />
        <div>
          <span className="eb-pill-green">{bike.manufacturerName}</span>
          <h3>{bike.modelName}</h3>
          <p>Update registration number or battery details</p>
        </div>
      </div>

      <form
        id="edit-bike-form"
        className="eb-form-stack"
        onSubmit={handleSaveChanges}
      >
        <label className="eb-field is-highlighted">
          <span>Vehicle Registration Number *</span>
          <input
            type="text"
            value={registrationNumber}
            onChange={(e) => {
              setError("");
              setRegistrationNumber(e.target.value.toUpperCase());
            }}
            required
          />
        </label>

        <div className="eb-two-col">
          <label className="eb-field">
            <span>Model Year *</span>
            <input
              type="text"
              value={modelYear}
              onChange={(e) => setModelYear(e.target.value)}
              required
            />
          </label>

          <label className="eb-field">
            <span>Battery Capacity (kWh) *</span>
            <input
              type="number"
              step="0.01"
              min="0.5"
              value={batteryCapacityKwh}
              onChange={(e) => setBatteryCapacityKwh(e.target.value)}
              required
            />
          </label>
        </div>

        <label className="eb-field">
          <span>Battery Variant *</span>
          <input
            type="text"
            value={batteryVariant}
            onChange={(e) => setBatteryVariant(e.target.value)}
            required
          />
        </label>

        <label className="eb-field">
          <span>Driving Range (km) *</span>
          <input
            type="number"
            min="10"
            value={drivingRangeKm}
            onChange={(e) => setDrivingRangeKm(e.target.value)}
            required
          />
        </label>

        <label className="eb-field">
          <span>Adapter Support</span>
          <input
            type="text"
            value={adapterSupport}
            onChange={(e) => setAdapterSupport(e.target.value)}
          />
        </label>

        {error && <p className="eb-error-msg">{error}</p>}
      </form>
    </MobileShell>
  );
}