export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const badRequest = (message) => new ApiError(400, 'VALIDATION_ERROR', message);
export const notFound = () => new ApiError(404, 'NOT_FOUND', 'Link not found');
export const aliasTaken = () => new ApiError(409, 'ALIAS_TAKEN', 'Alias is already taken');

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let apiError = error;
  if (!(error instanceof ApiError)) {
    if (error instanceof URIError) {
      apiError = notFound();
    } else if (error.type && error.status >= 400 && error.status < 500) {
      apiError = badRequest('Invalid request body');
    } else {
      console.error(error);
      apiError = new ApiError(500, 'INTERNAL_ERROR', 'Internal server error');
    }
  }

  res.status(apiError.status).json({
    error: { code: apiError.code, message: apiError.message },
  });
}
