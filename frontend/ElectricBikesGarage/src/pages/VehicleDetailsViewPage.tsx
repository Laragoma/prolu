import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  BatteryCharging,
  Edit3,
  Gauge,
  Star,
  Trash2,
  Zap,
  ArrowLeft,
} from "lucide-react";
import MobileShell from "../components/MobileShell";
import DeleteVehicleModal from "../components/DeleteVehicleModal";
import { useGarage } from "../context/GarageContext";

export default function VehicleDetailsViewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getBikeById, deleteBike, setPrimaryBike } = useGarage();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const bike = id ? getBikeById(id) : undefined;

  if (!bike) {
    return (
      <MobileShell
        title="Vehicle Details"
        onBack={() => navigate("/garage")}
      >
        <div className="eb-empty-garage">
          <h3>Bike Not Found</h3>
          <p>This electric bike may have been removed from your garage.</p>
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

  const handleConfirmDelete = () => {
    deleteBike(bike.id);
    setShowDeleteModal(false);
    navigate("/garage", { replace: true });
  };

  return (
    <MobileShell
      title="Vehicle Details"
      subtitle={bike.registrationNumber}
      onBack={() => navigate("/garage")}
      footer={
        <div className="eb-dual-footer">
          <button
            type="button"
            className="eb-btn-secondary"
            onClick={() => navigate(`/garage/${bike.id}/edit`)}
          >
            <Edit3 size={16} />
            <span>EDIT VEHICLE</span>
          </button>
          <button
            type="button"
            className="eb-btn-danger"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={16} />
            <span>DELETE VEHICLE</span>
          </button>
        </div>
      }
    >
      <div className="eb-hero-card">
        <img
          src={bike.imageSvg}
          alt={`${bike.manufacturerName} ${bike.modelName}`}
          className="eb-hero-img"
        />
        <div className="eb-hero-info">
          <h2>
            {bike.manufacturerName} {bike.modelName}
          </h2>
          <p>
            {bike.batteryVariant} • {bike.registrationNumber}
          </p>
          <div className="eb-hero-badges">
            {bike.isPrimary ? (
              <span className="eb-primary-badge">
                <Star size={12} fill="currentColor" /> Primary Vehicle
              </span>
            ) : (
              <button
                type="button"
                className="eb-nonprimary-btn"
                onClick={() => setPrimaryBike(bike.id)}
              >
                Set as Primary
              </button>
            )}
            <span className="eb-active-badge">● Active</span>
          </div>
        </div>
      </div>

      <div className="eb-metric-strip">
        <div className="eb-metric-box">
          <BatteryCharging size={18} />
          <strong>{bike.batteryCapacityKwh} kWh</strong>
          <span>Battery</span>
        </div>
        <div className="eb-metric-box">
          <Gauge size={18} />
          <strong>{bike.drivingRangeKm} km</strong>
          <span>Range</span>
        </div>
        <div className="eb-metric-box">
          <Zap size={18} />
          <strong>
            {bike.maxAcChargingKw !== null
              ? `${bike.maxAcChargingKw} kW`
              : "N/A"}
          </strong>
          <span>AC Max</span>
        </div>
        <div className="eb-metric-box">
          <Zap size={18} />
          <strong>
            {bike.maxDcChargingKw !== null
              ? `${bike.maxDcChargingKw} kW`
              : "No DC"}
          </strong>
          <span>DC Max</span>
        </div>
      </div>

      <div className="eb-compat-card">
        <h4>Complete Electric Bike Specifications</h4>
        <div className="eb-spec-row">
          <span>Manufacturer</span>
          <strong>{bike.manufacturerName}</strong>
        </div>
        <div className="eb-spec-row">
          <span>Model</span>
          <strong>{bike.modelName}</strong>
        </div>
        <div className="eb-spec-row">
          <span>Model Year</span>
          <strong>{bike.modelYear}</strong>
        </div>
        <div className="eb-spec-row">
          <span>Vehicle Number</span>
          <strong>{bike.registrationNumber}</strong>
        </div>
        <div className="eb-spec-row">
          <span>Battery Capacity</span>
          <strong>{bike.batteryCapacityKwh} kWh</strong>
        </div>
        <div className="eb-spec-row">
          <span>Battery Variant</span>
          <strong>{bike.batteryVariant}</strong>
        </div>
        <div className="eb-spec-row">
          <span>Driving Range</span>
          <strong>{bike.drivingRangeKm} km</strong>
        </div>
        <div className="eb-spec-row">
          <span>AC Charging Power</span>
          <strong>
            {bike.maxAcChargingKw !== null
              ? `${bike.maxAcChargingKw} kW`
              : "Not Applicable"}
          </strong>
        </div>
        <div className="eb-spec-row">
          <span>DC Charging Power</span>
          <strong>
            {bike.maxDcChargingKw !== null
              ? `${bike.maxDcChargingKw} kW`
              : "Not Supported"}
          </strong>
        </div>
        <div className="eb-spec-row">
          <span>Compatible Connectors</span>
          <strong>
            {bike.acConnectorName}
            {bike.dcConnectorName ? ` + ${bike.dcConnectorName}` : ""}
          </strong>
        </div>
        <div className="eb-spec-row">
          <span>Adapter Support</span>
          <strong>{bike.adapterSupport}</strong>
        </div>
      </div>

      <button
        type="button"
        className="eb-link-back-btn"
        onClick={() => navigate("/garage")}
      >
        <ArrowLeft size={16} />
        <span>Back to My Garage</span>
      </button>

      <DeleteVehicleModal
        isOpen={showDeleteModal}
        bikeLabel={`${bike.manufacturerName} ${bike.modelName} (${bike.registrationNumber})`}
        onCancel={() => setShowDeleteModal(false)}
        onConfirmDelete={handleConfirmDelete}
      />
    </MobileShell>
  );
}