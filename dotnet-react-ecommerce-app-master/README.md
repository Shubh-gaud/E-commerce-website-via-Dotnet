# CREAX Shop – Full Stack E-commerce App

This project is a modern, full-stack e-commerce web application built with ASP.NET Core (backend) and React (frontend). It features product browsing, checkout, admin authentication, Stripe payments, and more.

## Features

- Product catalog with categories and search
- Secure checkout and order management
- Stripe payment integration
- Admin login and order dashboard
- Email notifications (configurable)
- Rate limiting and security middleware
- Responsive, modern UI with Tailwind CSS

## Tech Stack

- **Backend:** ASP.NET Core 8, Entity Framework Core, Stripe API
- **Frontend:** React 19, Vite, Tailwind CSS, Axios
- **Database:** LocalDB (default, configurable)

## Project Structure

- `backend/` – ASP.NET Core Web API (C#)
- `frontend/` – React SPA (JavaScript)

## Getting Started

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js & npm](https://nodejs.org/)

### Backend Setup
1. Navigate to `backend/`:
	```sh
	cd backend
	```
2. Restore and run migrations (optional):
	```sh
	dotnet restore
	dotnet ef database update
	```
3. Run the API:
	```sh
	dotnet run
	```
4. Configure `appsettings.json` for Stripe and email if needed.

### Frontend Setup
1. Navigate to `frontend/`:
	```sh
	cd frontend
	npm install
	npm run dev
	```
2. The app runs at [http://localhost:5173](http://localhost:5173) (default Vite port).

### Environment Variables
- Backend: Place secrets in `appsettings.Development.json` or `.env` (see sample keys in `appsettings.json`).
- Frontend: Set `VITE_API_BASE_URL` in a `.env` file if backend runs on a custom port.

## Demo Admin Credentials
- Username: `shopai-admin` / Password: `ShopAI123!`
- Username: `shopai-demo` / Password: `Demo456!@`

## API Endpoints
- `/api/product` – Product catalog
- `/api/order` – Orders
- `/api/payment` – Stripe payments
- `/api/auth` – Admin login

## License
MIT
