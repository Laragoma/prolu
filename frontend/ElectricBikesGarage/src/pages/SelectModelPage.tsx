import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Search, ArrowRight } from "lucide-react";
import MobileShell from "../components/MobileShell";
import { BIKE_MANUFACTURERS, BIKE_MODELS } from "../data/bikesCatalog";
import { useGarage } from "../context/GarageContext";

export default function SelectModelPage() {
  const navigate = useNavigate();
  const { draft, selectModel } = useGarage();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!draft?.manufacturerId) {
      navigate("/", { replace: true });
    }
  }, [draft?.manufacturerId, navigate]);

  const manufacturer = BIKE_MANUFACTURERS.find(
    (m) => m.id === draft?.manufacturerId
  );

  const models = BIKE_MODELS.filter(
    (m) =>
      m.manufacturerId === draft?.manufacturerId &&
      m.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const selectedModelId = draft?.modelId ?? "";

  const handleContinue = () => {
    if (!selectedModelId) return;
    navigate("/vehicle-details");
  };

  if (!manufacturer) return null;

  return (
    <MobileShell
      title="Select Bike Model"
      subtitle={manufacturer.name}
      onBack={() => navigate("/")}
      stepIndicator={{ current: 2, total: 4 }}
      footer={
        <button
          type="button"
          className="eb-btn-primary"
          disabled={!selectedModelId}
          onClick={handleContinue}
        >
          <span>Continue to Vehicle Details</span>
          <ArrowRight size={18} />
        </button>
      }
    >
      <div className="eb-section-intro">
        <h2>Select {manufacturer.name} Model</h2>
        <p>Choose your electric bike model to load specifications.</p>
      </div>

      <div className="eb-search-box">
        <Search size={17} />
        <input
          type="text"
          placeholder={`Search ${manufacturer.name} models...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="eb-model-list">
        {models.map((model) => {
          const isSelected = model.id === selectedModelId;
          return (
            <button
              key={model.id}
              type="button"
              className={`eb-model-card ${isSelected ? "is-selected" : ""}`}
              onClick={() => selectModel(manufacturer, model)}
            >
              <img
                src={model.imageSvg}
                alt={model.name}
                className="eb-model-thumb"
              />
              <div className="eb-model-info">
                <strong>{model.name}</strong>
                <span>
                  {model.category} • {model.batteryCapacityKwh} kWh •{" "}
                  {model.drivingRangeKm} km
                </span>
              </div>
              {isSelected ? (
                <CheckCircle2 size={20} className="eb-check-green" />
              ) : (
                <span className="eb-radio-circle" />
              )}
            </button>
          );
        })}
      </div>
    </MobileShell>
  );
}