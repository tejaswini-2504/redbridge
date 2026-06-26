# RED BRIDGE - Blood Donation Platform 🩸

**RED BRIDGE** (formerly RedBridge) is a modern, responsive, and life-saving web platform designed to bridge the gap between blood donors and recipients/hospitals. By leveraging real-time data, MongoDB backend integration, and a highly accessible frontend interface, RED BRIDGE makes it easier than ever to save lives through blood donation.

---

## 📋 Table of Contents
- [Features](#-features)
- [Tech Stack](#%EF%B8%8F-tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Setup and Installation](#-setup-and-installation)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Rebranding & Design System](#-rebranding--design-system)
- [Emergency Integration](#-emergency-integration)
- [License](#-license)

---

## ✨ Features

- **Donor Registration & Search:** Easy sign-up process for donors and an advanced filtering system (by blood group, location, and radius) using the Haversine formula for distance calculation.
- **Interactive Dashboard:** Live counts of available donors, active blood requests, lives saved, and a map showing donor locations.
- **Emergency Action Panel:** Rapid access to emergency contacts, emergency blood requests, police dispatcher alerts, and ambulance routing.
- **Multilingual Support:** Dynamic language switching (English, Hindi, Kannada, Telugu, Tamil, etc.) through `translation.js` to ensure the platform is accessible to all.
- **Robust Profile & Settings Management:** Allows users to easily update registration details, notification preferences, and privacy settings.
- **MongoDB Backend:** Seamless migration from local storage mock data to a MongoDB Atlas cluster for persistence and scaling.

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (Vanilla Custom Theme), JavaScript (ES6+), Google Maps API, Translation API.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB Atlas (via Mongoose ODM).
- **Environment Management:** Dotenv (for securing database credentials).

---

## 📁 Project Directory Structure

```text
├── RedBridge 3.o/                       # Root Workspace
│   ├── RedBridge/                       # Subproject with Backend & Frontend Copy
│   │   ├── backend/
│   │   │   ├── models/
│   │   │   │   └── Donor.js             # Mongoose Schema definition for Donors
│   │   │   └── server.js                # Express Server running APIs
│   │   ├── frontend/                    # Duplicate frontend assets
│   │   ├── database/                    # Database configuration files
│   │   ├── .env                         # Backend environment variables
│   │   ├── package.json                 # Backend dependencies
│   │   └── Raktha walkthrough           # Migration walk-through guide
│   │
│   ├── index.html                       # Homepage (main entrypoint)
│   ├── dashboard.html                   # Main Dashboard UI
│   ├── donor.html                       # Donor Search page
│   ├── emergency.html                   # Emergency Dashboard
│   ├── login.html                       # User login (Email, Phone/OTP)
│   ├── profile.html                     # User profile management
│   ├── settings.html                    # Platform settings
│   ├── style.css                        # Global custom CSS styles (Redesign Red theme)
│   ├── script.js                        # General UI utility script
│   ├── dashboard.js                     # Dashboard interaction logic
│   ├── donor.js                         # Donor searching & filtering logic
│   ├── translation.js                   # Client-side multi-language translation dictionary
│   └── .gitignore                       # Git ignore list
```

---

## 🚀 Setup and Installation

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v16+ recommended) and a running instance of MongoDB (or a MongoDB Atlas URI connection string).

### Backend Setup
1. Open a terminal and navigate to the `RedBridge` subdirectory:
   ```bash
   cd RedBridge
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Configure the environment variables in a `.env` file (created automatically or modify the existing one):
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.nteydtt.mongodb.net/redbridge?retryWrites=true&w=majority
   ```
4. Start the Express server:
   ```bash
   npm start
   ```
   *You should see a message: `Server running on port 5000` and `Successfully connected to MongoDB`.*

### Frontend Setup
1. Launch any local server or simply open the root [index.html](file:///c:/Users/acchu/Downloads/RedBridge%203.o/index.html) file directly in your browser.
2. Complete a registration form to test the MongoDB connection. Upon successful submission, your donor info will appear on the [dashboard.html](file:///c:/Users/acchu/Downloads/RedBridge%203.o/dashboard.html).

---

## 🎨 Rebranding & Design System

The redesign features a premium medical/blood donation aesthetic:
- **Brand Colors:** Sleek crimson red (`#DC2626` / `#991B1B`) paired with clinical whites and deep charcoal text for high contrast readability.
- **Typography:** Responsive custom font families suited for healthcare platforms.
- **Micro-interactions:** Custom UI transitions, card hover highlights, key statistics loading animations, and status pulse effects.

---

## 🚨 Emergency Integration
- **Ambulance (`ambulance.html`):** Fast tracker and dispatcher mapping.
- **Police (`police.html`):** Emergency dispatch integration.
- **Live Notifications (`live.html`):** Instant notifications for active critical blood request broadcasts.

---

## 📄 License
This project is licensed under the MIT License. See the LICENSE file for details.
