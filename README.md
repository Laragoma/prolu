# EV Charging Ecosystem – Smart EV Charging Platform

A multi-module Electric Vehicle (EV) charging platform designed to simplify EV charging station discovery, charger shopping, slot booking, charging management and supplier operations through an integrated digital ecosystem.

## Project Overview

The EV Charging Ecosystem is a smart application designed to connect EV users, charging station suppliers and EV drivers through a unified platform.

The platform aims to provide a convenient and efficient charging experience by allowing users to discover nearby charging stations, explore EV charging equipment, book charging slots, manage payments and monitor their charging activities.

It is designed around three primary operational modules:

1. **EV User Module**
2. **EV Supplier Module**
   - Household Suppliers
   - Commercial Suppliers
3. **EV Driver Module**

A separate private Admin management portal is also planned to support centralized platform administration, monitoring and management.

## Project Objectives

- Simplify the discovery of nearby EV charging stations.
- Provide a centralized platform for EV charging equipment.
- Enable convenient charging slot booking and management.
- Connect charging station owners with EV customers.
- Support household and commercial charging station suppliers.
- Improve charging accessibility through location-based services.
- Provide a scalable ecosystem for EV users, suppliers and drivers.

## Application Modules

### 1. EV User Module

The EV User module focuses on providing customers with an integrated EV charging and shopping experience.

**Key Functionalities:**

- User registration and login.
- User home screen and dashboard.
- EV charger shopping catalogue.
- Product categories and charger details.
- Product search and browsing.
- Shopping cart management.
- Checkout and order management.
- Charging station discovery.
- Charging station details.
- Charging slot selection and booking.
- Booking confirmation.
- Payment method selection.
- Order history and order details.
- Wallet management.
- Trip information.
- User profile management.

### 2. EV Supplier Module

The Supplier module enables individuals and businesses to register and manage their EV charging infrastructure.

**Submodules:**

**A. Household Supplier**
- Household supplier registration and login.
- Add and manage home charging points.
- Configure AC/DC charger specifications.
- Specify charging power and connector types.
- Set charging tariffs and availability.
- Manage booking requests.
- Monitor station usage and earnings.

**B. Commercial Supplier**
- Commercial supplier registration and login.
- Register and manage multiple charging stations.
- Manage multiple charging points.
- Configure charger specifications and connector compatibility.
- Set pricing, tariffs and operating hours.
- Manage charging slot availability.
- Handle customer booking requests.
- Monitor station performance and earnings.
- Manage nearby amenities and additional services.

### 3. EV Driver Module

The Driver module is designed to support EV drivers with their driving, journey and charging-related activities.

**Planned Functionalities:**

- Driver registration and login.
- Driver profile management.
- Driver dashboard.
- Vehicle information management.
- Trip and journey management.
- Nearby charging station discovery.
- Navigation and route planning.
- Charging station information.
- Charging activity tracking.
- Trip history and notifications.

### 4. Admin Management Portal (Private)

A separate administrative portal is planned to provide centralized management and monitoring of the entire EV ecosystem.

**Planned Functionalities:**

- Secure administrator authentication.
- Admin dashboard and analytics.
- User management.
- Supplier verification and management.
- Driver management.
- Charging station management.
- Booking and charging session monitoring.
- Payment and transaction monitoring.
- Supplier earnings and commission management.
- Complaint and dispute management.
- Activity tracking and audit logs.
- Platform configuration and reporting.

**Note:** The Admin portal is intended for authorized administrators only and will not be exposed through the public EV mobile application's registration or navigation screens.

## Technology Stack

| Technology | Purpose |
|---|---|
| React Native | Cross-platform mobile application development |
| Expo | Mobile application development and build environment |
| TypeScript | Type-safe application development |
| React | Component-based UI development |
| Expo Router | File-based application navigation |
| Python | Backend language |
| FastAPI | REST API framework |
| Uvicorn | ASGI development server |
| React Context API | Application state management |
| JavaScript / TypeScript | Application logic |
| Git & GitHub | Version control and collaboration |

*Database and payment gateway integrations will be finalized during the backend development phase.*

## Project Architecture

The project follows a modular architecture to maintain separation between different application modules.

**Main architectural layers:**

- `app/` – Application routing, navigation and page layouts.
- `src/User/` – EV User module implementation.
- `src/Supplier/` – EV Supplier module implementation.
- `src/Driver/` – EV Driver module implementation.
- `backend/` – Python FastAPI service, API routes and configuration.
- `assets/` – Application images, icons and other static resources.
- `admin-web/` – Planned separate private Admin web application.

Each operational module is intended to maintain its own screens, components, contexts, data, styles and services wherever applicable.

## Installation and Setup

### Prerequisites
- npm
- Git
- Visual Studio Code (recommended)
- Expo Go application (for mobile testing)

### Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

### Navigate to the Project

```bash
cd SAAS-Project-1
```

### Install Dependencies

```bash
npm install
```

### Start the Expo Development Server

```bash
npx expo start
```

Scan the QR code using Expo Go to run the application on a compatible mobile device.

For web development:

```bash
npx expo start --web
```

### Python/FastAPI Backend (Windows PowerShell)

The backend requires Python 3.11 or newer. From the repository root, create a virtual environment and install the backend dependencies:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Start the development API server:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Open `http://127.0.0.1:8000/docs` for the interactive API docs or `http://127.0.0.1:8000/api/v1/health` for the health check. The Expo web app and Admin Vite app are included in the default development CORS allowlist in `.env.example`.

For testing from a physical device, connect the device and development computer to the same network and use the computer's LAN IP (for example, `http://192.168.1.10:8000`) as the API host in the app. Keep the server bound to `0.0.0.0` only for local development; production deployment should use an appropriately secured hosting configuration.

The backend environment settings are read from `backend/.env`. Update `CORS_ORIGINS` there with comma-separated browser origins when your local frontend ports differ. Do not commit `.env`; use `.env.example` as the template.

## Future Enhancements

- Real-time charging station availability.
- GPS-based nearby station discovery.
- Interactive maps and route planning.
- Live charging session monitoring.
- Secure online payment integration.
- Digital wallet and refund management.
- Supplier earnings and analytics dashboard.
- Driver trip tracking and navigation.
- Push notifications and booking alerts.
- Customer ratings and reviews.
- Centralized Admin analytics and monitoring.
- Production deployment and cloud infrastructure.
---

**EV Charging Ecosystem – Building a Smarter and More Connected EV Charging Experience.**
