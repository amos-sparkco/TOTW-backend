# TOTW Backend

Backend API service for TaliOnTheWave (TOTW) surf conditions monitoring application.

## Overview

Node.js/Express backend that provides:
- Beach data management
- Wave conditions from marine weather services
- Real-time forecasts
- Email notifications for surf conditions
- User preferences and favorites

## Prerequisites

- Node.js 14+
- MongoDB (or configured database)
- Redis (optional, for caching)

## Installation

```bash
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Required environment variables:
- `PORT` - Server port (default: 8000)
- `MONGODB_URI` - MongoDB connection string
- `EMAIL_*` - Email service configuration (see EMAIL_SETUP.md)

## Running

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

## Docker

Build:
```bash
docker build -t totw-backend .
```

Run:
```bash
docker run -p 8000:8000 --env-file .env totw-backend
```

## API Endpoints

- `GET /api/beaches` - Get all beaches
- `GET /api/beaches/:id` - Get specific beach
- `GET /api/waves/:beachId` - Get wave conditions
- `GET /api/forecast/:beachId` - Get forecast
- `POST /api/notifications` - Configure notifications

## Documentation

- [Email Setup](EMAIL_SETUP.md) - Configure email notifications
- [Gmail Setup](GMAIL_SETUP.md) - Gmail-specific configuration

## License

Private
