import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Search, ArrowRight } from "lucide-react";
import MobileShell from "../components/MobileShell";
import { BIKE_MANUFACTURERS } from "../data/bikesCatalog";
import { useGarage } from "../context/GarageContext";

export default function ChooseManufacturerPage() {
  const navigate = useNavigate();
  const { draft, selectManufacturer } = useGarage();
  const [search, setSearch] = useState("");

  const filteredBrands = BIKE_MANUFACTURERS.filter(
    (b) =>
      b.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      b.tagline.toLowerCase().includes(search.trim().toLowerCase())
  );

  const selectedId = draft?.manufacturerId ?? "";

  const handleContinue = () => {
    if (!selectedId) return;
    navigate("/select-model");
  };

  return (
    <MobileShell
      title="Select Bike Brand"
      subtitle="Electric Bikes Only"
      stepIndicator={{ current: 1, total: 4 }}
      footer={
        <button
          type="button"
          className="eb-btn-primary"
          disabled={!selectedId}
          onClick={handleContinue}
        >
          <span>Continue to Model</span>
          <ArrowRight size={18} />
        </button>
      }
    >
      <div className="eb-section-intro">
        <h2>Choose Bike Manufacturer</h2>
        <p>Select your electric motorcycle or bike manufacturer.</p>
      </div>

      <div className="eb-search-box">
        <Search size={17} />
        <input
          type="text"
          placeholder="Search electric bike brand..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="eb-brand-grid">
        {filteredBrands.map((brand) => {
          const isSelected = brand.id === selectedId;
          return (
            <button
              key={brand.id}
              type="button"
              className={`eb-brand-card ${isSelected ? "is-selected" : ""}`}
              onClick={() => selectManufacturer(brand)}
            >
              {isSelected && (
                <span className="eb-selected-badge" aria-hidden="true">
                  <CheckCircle2 size={18} />
                </span>
              )}
              <img
                src={brand.logoSvg}
                alt={`${brand.name} logo`}
                className="eb-brand-logo"
              />
              <strong className="eb-brand-name">{brand.name}</strong>
              <span className="eb-brand-sub">{brand.tagline}</span>
            </button>
          );
        })}
      </div>

      {filteredBrands.length === 0 && (
        <div className="eb-empty-inline">
          No electric bike manufacturers match &ldquo;{search}&rdquo;.
        </div>
      )}
    </MobileShell>
  );
}