export const port = Number(process.env.PORT) || 8080;
export const baseUrl = new URL(process.env.BASE_URL || `http://localhost:${port}`);
