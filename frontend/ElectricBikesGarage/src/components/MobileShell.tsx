import React from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Warehouse } from "lucide-react";

interface MobileShellProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showGarageShortcut?: boolean;
  stepIndicator?: { current: number; total: number };
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export default function MobileShell({
  title,
  subtitle,
  onBack,
  showGarageShortcut = true,
  stepIndicator,
  footer,
  children,
}: MobileShellProps) {
  const navigate = useNavigate();

  return (
    <div className="eb-app-viewport">
      <div className="eb-mobile-frame">
        <header className="eb-header">
          <div className="eb-header-row">
            {onBack ? (
              <button
                type="button"
                className="eb-icon-btn"
                onClick={onBack}
                aria-label="Go back"
              >
                <ChevronLeft size={22} />
              </button>
            ) : (
              <div className="eb-icon-spacer" />
            )}

            <div className="eb-header-titles">
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>

            {showGarageShortcut ? (
              <button
                type="button"
                className="eb-icon-btn"
                onClick={() => navigate("/garage")}
                aria-label="Open My Garage"
                title="My Garage"
              >
                <Warehouse size={20} />
              </button>
            ) : (
              <div className="eb-icon-spacer" />
            )}
          </div>

          {stepIndicator && (
            <div className="eb-step-dots" aria-label="Progress">
              {Array.from({ length: stepIndicator.total }).map((_, idx) => (
                <span
                  key={idx}
                  className={`eb-step-pill ${
                    idx + 1 <= stepIndicator.current ? "is-active" : ""
                  }`}
                />
              ))}
            </div>
          )}
        </header>

        <main className="eb-content">{children}</main>

        {footer && <footer className="eb-footer">{footer}</footer>}
      </div>
    </div>
  );
}