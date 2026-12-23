export type HTTPErrorCode = 400 | 401 | 403 | 404 | 429 | 500;

export class ApiError extends Error {
  public code: HTTPErrorCode;

  constructor(message: string, code: HTTPErrorCode) {
    super(message);
    this.code = code;
    this.name = "ApiError";
    this.message = message;
  }
}
