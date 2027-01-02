export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function badRequest(message) {
  return new AppError(400, message);
}

export function notFound(message = 'Not found') {
  return new AppError(404, message);
}