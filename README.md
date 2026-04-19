# Smart Hostel UI

This is the front-end application for the Smart Hostel Management System, built with **React**, **Vite**, and **Bootstrap**. 
It features a highly responsive and modern design using secure stateless architecture and JWT implementations.

## Technology Stack
- **Framework:** React 18
- **Build Tool:** Vite
- **Routing:** React Router DOM
- **UI & Styling:** Bootstrap 5, Reactstrap, Custom CSS / Glassmorphism
- **API Communication:** Axios
- **Authentication:** JWT (JSON Web Tokens) with Session Storage

## Getting Started

### Prerequisites
Make sure you have Node JS and NPM installed on your local environment.

### Installation & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the local development server:
   ```bash
   npm run dev
   ```

## Key Features
- **Stateless Authentication:** Automatically handles JSON Web Tokens mapping to session storage constraints securely.
- **Role Detection:** Dynamically unpacks and leverages JWT properties.
- **Enterprise Features:** Readily scales for bed allocation, visitor tracking, rent payments, and internal maintenance complaints.
