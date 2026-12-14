import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BatteryCharging, Calendar, Gauge, Hash, Zap } from "lucide-react";
import MobileShell from "../components/MobileShell";
import { useGarage } from "../context/GarageContext";

export default function BikeDetailsPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useGarage();
  const [error, setError] = useState("");

  useEffect(() => {
    if (!draft?.modelId) {
      navigate("/", { replace: true });
    }
  }, [draft?.modelId, navigate]);

  if (!draft) return null;

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.registrationNumber.trim()) {
      setError("Please enter your bike Vehicle Registration Number.");
      return;
    }
    if (draft.batteryCapacityKwh <= 0 || draft.drivingRangeKm <= 0) {
      setError("Battery capacity and driving range must be greater than zero.");
      return;
    }
    setError("");
    navigate("/charging-compatibility");
  };

  return (
    <MobileShell
      title="Bike Vehicle Details"
      subtitle="Step 3 of 4"
      onBack={() => navigate("/select-model")}
      stepIndicator={{ current: 3, total: 4 }}
      footer={
        <button
          type="submit"
          form="bike-details-form"
          className="eb-btn-primary"
        >
          <span>Charging Compatibility</span>
          <ArrowRight size={18} />
        </button>
      }
    >
      <div className="eb-selected-banner">
        <img src={draft.imageSvg} alt={draft.modelName} />
        <div>
          <span className="eb-pill-green">{draft.manufacturerName}</span>
          <h3>{draft.modelName}</h3>
        </div>
      </div>

      <form
        id="bike-details-form"
        className="eb-form-stack"
        onSubmit={handleProceed}
      >
        <div className="eb-two-col">
          <label className="eb-field">
            <span>Manufacturer</span>
            <input type="text" value={draft.manufacturerName} readOnly />
          </label>

          <label className="eb-field">
            <span>Bike Model Name</span>
            <input type="text" value={draft.modelName} readOnly />
          </label>
        </div>

        <div className="eb-two-col">
          <label className="eb-field">
            <span>
              <Calendar size={14} /> Model Year
            </span>
            <input
              type="text"
              value={draft.modelYear}
              onChange={(e) => updateDraft({ modelYear: e.target.value })}
              required
            />
          </label>

          <label className="eb-field">
            <span>
              <BatteryCharging size={14} /> Battery Capacity (kWh)
            </span>
            <input
              type="number"
              step="0.01"
              min="0.5"
              value={draft.batteryCapacityKwh}
              onChange={(e) =>
                updateDraft({
                  batteryCapacityKwh: parseFloat(e.target.value) || 0,
                })
              }
              required
            />
          </label>
        </div>

        <label className="eb-field">
          <span>Battery Variant</span>
          <input
            type="text"
            value={draft.batteryVariant}
            onChange={(e) => updateDraft({ batteryVariant: e.target.value })}
            required
          />
        </label>

        <div className="eb-two-col">
          <label className="eb-field">
            <span>
              <Gauge size={14} /> Driving Range (km)
            </span>
            <input
              type="number"
              min="10"
              value={draft.drivingRangeKm}
              onChange={(e) =>
                updateDraft({
                  drivingRangeKm: parseInt(e.target.value, 10) || 0,
                })
              }
              required
            />
          </label>

          <label className="eb-field">
            <span>
              <Zap size={14} /> Max AC Power (kW)
            </span>
            <input
              type="text"
              value={
                draft.maxAcChargingKw !== null
                  ? `${draft.maxAcChargingKw} kW`
                  : "Not Applicable"
              }
              readOnly
            />
          </label>
        </div>

        <label className="eb-field">
          <span>
            <Zap size={14} /> Max DC Charging Power (kW)
          </span>
          <input
            type="text"
            value={
              draft.maxDcChargingKw !== null
                ? `${draft.maxDcChargingKw} kW`
                : "Not Supported"
            }
            readOnly
          />
        </label>

        <label className="eb-field is-highlighted">
          <span>
            <Hash size={14} /> Vehicle Registration Number *
          </span>
          <input
            type="text"
            placeholder="e.g. TS09EV1234"
            value={draft.registrationNumber}
            onChange={(e) => {
              setError("");
              updateDraft({
                registrationNumber: e.target.value.toUpperCase(),
              });
            }}
            required
          />
        </label>

        {error && <p className="eb-error-msg">{error}</p>}
      </form>
    </MobileShell>
  );
}