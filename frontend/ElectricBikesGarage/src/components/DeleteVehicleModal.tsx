import React from "react";
import { Trash2, X } from "lucide-react";

interface DeleteVehicleModalProps {
  isOpen: boolean;
  bikeLabel?: string;
  onCancel: () => void;
  onConfirmDelete: () => void;
}

export default function DeleteVehicleModal({
  isOpen,
  bikeLabel,
  onCancel,
  onConfirmDelete,
}: DeleteVehicleModalProps) {
  if (!isOpen) return null;

  return (
    <div className="eb-modal-overlay" onClick={onCancel}>
      <div
        className="eb-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-bike-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="eb-modal-close"
          onClick={onCancel}
          aria-label="Close popup"
        >
          <X size={18} />
        </button>

        <div className="eb-modal-danger-icon">
          <Trash2 size={26} />
        </div>

        <h2 id="delete-bike-title" className="eb-modal-title">
          Delete Vehicle?
        </h2>

        <p className="eb-modal-message">
          Are you sure you want to remove this bike from your garage?
        </p>

        {bikeLabel && <div className="eb-modal-bike-tag">{bikeLabel}</div>}

        <div className="eb-modal-actions">
          <button
            type="button"
            className="eb-btn-secondary"
            onClick={onCancel}
          >
            CANCEL
          </button>
          <button
            type="button"
            className="eb-btn-danger"
            onClick={onConfirmDelete}
          >
            CONFIRM DELETE
          </button>
        </div>
      </div>
    </div>
  );
}