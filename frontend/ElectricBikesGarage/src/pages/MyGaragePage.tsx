import React from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Star, Bike } from "lucide-react";
import MobileShell from "../components/MobileShell";
import { useGarage } from "../context/GarageContext";

export default function MyGaragePage() {
  const navigate = useNavigate();
  const { bikes, clearDraft, setPrimaryBike } = useGarage();

  const handleStartAddBike = () => {
    clearDraft();
    navigate("/");
  };

  const primaryCount = bikes.filter((b) => b.isPrimary).length;

  return (
    <MobileShell
      title="My Garage"
      subtitle="Electric Bikes"
      showGarageShortcut={false}
      footer={
        <button
          type="button"
          className="eb-btn-primary"
          onClick={handleStartAddBike}
        >
          <Plus size={18} />
          <span>Add Vehicle</span>
        </button>
      }
    >
      <div className="eb-garage-summary">
        <div className="eb-summary-tile">
          <Bike size={18} className="eb-check-green" />
          <div>
            <strong>{bikes.length}</strong>
            <span>{bikes.length === 1 ? "Bike" : "Bikes"}</span>
          </div>
        </div>
        <div className="eb-summary-tile">
          <Star size={18} className="eb-star-gold" />
          <div>
            <strong>{primaryCount}</strong>
            <span>Primary</span>
          </div>
        </div>
      </div>

      {bikes.length === 0 ? (
        <div className="eb-empty-garage">
          <div className="eb-empty-icon">
            <Bike size={34} />
          </div>
          <h3>No Electric Bikes in Your Garage</h3>
          <p>
            Add your electric motorcycle or commuter bike to track battery specs,
            registration number, and compatible chargers.
          </p>
          <button
            type="button"
            className="eb-btn-primary"
            onClick={handleStartAddBike}
          >
            <Plus size={18} />
            <span>Add Your First Electric Bike</span>
          </button>
        </div>
      ) : (
        <div className="eb-garage-grid">
          {bikes.map((bike) => (
            <div
              key={bike.id}
              className={`eb-garage-card ${
                bike.isPrimary ? "is-primary-card" : ""
              }`}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/garage/${bike.id}`)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(`/garage/${bike.id}`);
                }
              }}
            >
              <img
                src={bike.imageSvg}
                alt={`${bike.manufacturerName} ${bike.modelName}`}
                className="eb-garage-card-img"
              />
              <div className="eb-garage-card-body">
                <span className="eb-garage-brand">{bike.manufacturerName}</span>
                <strong>{bike.modelName}</strong>
                <span className="eb-garage-reg">{bike.registrationNumber}</span>
                <span className="eb-garage-meta">
                  {bike.batteryCapacityKwh} kWh • {bike.drivingRangeKm} km
                </span>

                {bike.isPrimary ? (
                  <span className="eb-primary-badge">
                    <Star size={12} fill="currentColor" /> Primary Vehicle
                  </span>
                ) : (
                  <button
                    type="button"
                    className="eb-nonprimary-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPrimaryBike(bike.id);
                    }}
                  >
                    Set Primary
                  </button>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            className="eb-add-tile-card"
            onClick={handleStartAddBike}
          >
            <span className="eb-plus-circle">
              <Plus size={22} />
            </span>
            <strong>Add Vehicle</strong>
            <span>Add another electric bike</span>
          </button>
        </div>
      )}
    </MobileShell>
  );
}