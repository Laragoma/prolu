import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Plug, ShieldCheck, Zap } from "lucide-react";
import MobileShell from "../components/MobileShell";
import { useGarage } from "../context/GarageContext";

export default function ChargingCompatibilityPage() {
  const navigate = useNavigate();
  const { draft, addDraftToGarage } = useGarage();

  useEffect(() => {
    if (!draft?.modelId || !draft.registrationNumber.trim()) {
      navigate("/vehicle-details", { replace: true });
    }
  }, [draft, navigate]);

  if (!draft) return null;

  const handleAddToGarage = () => {
    const saved = addDraftToGarage();
    if (saved) {
      navigate("/garage", { replace: true });
    }
  };

  const dcSupported =
    draft.dcConnectorName !== null && draft.maxDcChargingKw !== null;

  return (
    <MobileShell
      title="Charging Compatibility"
      subtitle="Step 4 of 4"
      onBack={() => navigate("/vehicle-details")}
      stepIndicator={{ current: 4, total: 4 }}
      footer={
        <button
          type="button"
          className="eb-btn-primary"
          onClick={handleAddToGarage}
        >
          <span>ADD TO MY GARAGE</span>
          <Check size={18} />
        </button>
      }
    >
      <div className="eb-selected-banner">
        <img src={draft.imageSvg} alt={draft.modelName} />
        <div>
          <span className="eb-pill-green">{draft.registrationNumber}</span>
          <h3>
            {draft.manufacturerName} {draft.modelName}
          </h3>
          <p>
            {draft.batteryCapacityKwh} kWh • {draft.drivingRangeKm} km Range
          </p>
        </div>
      </div>

      <div className="eb-compat-card">
        <div className="eb-compat-header">
          <Plug size={18} />
          <h4>AC Charging Connector</h4>
        </div>
        <div className="eb-spec-row">
          <span>AC Connector Name</span>
          <strong>{draft.acConnectorName}</strong>
        </div>
        <div className="eb-spec-row">
          <span>Charging Power (AC)</span>
          <strong>
            {draft.maxAcChargingKw !== null
              ? `${draft.maxAcChargingKw} kW`
              : "Not Applicable"}
          </strong>
        </div>
      </div>

      <div className="eb-compat-card">
        <div className="eb-compat-header">
          <Zap size={18} />
          <h4>DC Fast Charging</h4>
        </div>
        <div className="eb-spec-row">
          <span>DC Connector Name</span>
          <strong className={!dcSupported ? "eb-muted-text" : ""}>
            {dcSupported ? draft.dcConnectorName : "Not Supported"}
          </strong>
        </div>
        <div className="eb-spec-row">
          <span>Maximum DC Charging Power</span>
          <strong className={!dcSupported ? "eb-muted-text" : ""}>
            {dcSupported ? `${draft.maxDcChargingKw} kW` : "Not Supported"}
          </strong>
        </div>
      </div>

      <div className="eb-compat-card">
        <div className="eb-compat-header">
          <ShieldCheck size={18} />
          <h4>Adapter &amp; Station Compatibility</h4>
        </div>
        <div className="eb-spec-row">
          <span>Adapter Support</span>
          <strong>{draft.adapterSupport}</strong>
        </div>
        <p className="eb-compat-note">{draft.compatibleChargingInfo}</p>
      </div>
    </MobileShell>
  );
}