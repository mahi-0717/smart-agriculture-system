# NEXUSAG – Smart Agriculture System

A modern, interactive Smart Agriculture dashboard designed to bring essential agricultural management tools together in one interface.

NEXUSAG provides a centralized platform for viewing agricultural data, managing crop information, monitoring irrigation, and performing land-related calculations.

## Features

- **Command Center:** Dashboard displaying key agricultural metrics and visual analytics.
- **Flora Database:** Interface for viewing and managing crop-related information.
- **Hydro-Control:** Irrigation monitoring interface with visual charts and controls.
- **Terra Matrix:** Land-related calculations and analysis.
- **Login Interface:** User login screen.
- **Interactive UI:** Responsive dashboard components, charts, and navigation.

## Screenshots

### Command Center
![NEXUSAG Dashboard](public/images/farm-dashboard.webp)

### Flora Database
![Crop Management](public/images/crop-field.webp)

### Hydro-Control
![Irrigation Dashboard](public/images/irrigation.webp)

### Terra Matrix
![Soil Analysis](public/images/soil-analysis.webp)

## Technologies Used

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- Recharts
- Framer Motion
- React Router
- Lucide React

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

- Node.js
- npm

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/mahi-0717/smart-agriculture-system.git
   ```

2. Navigate to the project directory:

   ```bash
   cd smart-agriculture-system
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

## Project Structure

```text
smart-agriculture-system/
├── public/
│   └── images/
├── src/
│   ├── pages/
│   ├── components/
│   └── ...
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
└── README.md
```

## Implementation Note

This repository currently contains the frontend implementation. Application interactions and state are handled on the frontend.

The `System_Architecture.md` file describes a proposed backend architecture. A separate backend using technologies such as FastAPI and MongoDB has not yet been implemented in this repository.

## Future Enhancements

- Backend API integration
- Database connectivity
- Real-time agricultural data
- Weather and soil sensor integration
- User authentication and data persistence

## Author

**Mahi**

GitHub: [mahi-0717](https://github.com/mahi-0717)