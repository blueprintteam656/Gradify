// Single source of truth for the API origin.
//
// The SRS fixes one versioned prefix for every endpoint (GET /api/v1/projects,
// GET /api/v1/dashboard, GET /api/v1/admin/users, ...), so the prefix lives
// here once instead of being repeated in each service.
export const DEFAULT_API_BASE_URL = "/api/v1";

const configured = String(import.meta.env.VITE_API_BASE_URL || "").trim();

// Set VITE_API_BASE_URL to point somewhere else, always including the versioned
// prefix, for example http://localhost:5000/api/v1. When it is unset the app
// stays on the same origin under /api/v1, and the mock services stay in charge
// of the pages that have them.
export const API_BASE_URL = (configured || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
