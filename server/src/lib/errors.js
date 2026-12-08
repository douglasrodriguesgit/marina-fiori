/** Erro com status HTTP e código estável, devolvido como { error: { code, message, fields } }. */
export class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const badRequest = (message, fields) => new HttpError(422, "VALIDATION_ERROR", message, fields);
export const notFound = (message = "Não encontrado.") => new HttpError(404, "NOT_FOUND", message);
export const conflict = (code, message) => new HttpError(409, code, message);

/** Encaminha erros de handlers async para o middleware de erro do Express 4. */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
