export class ApiError extends Error {
  status: number;
  code: string;
  details: any;
  isOperational: boolean;

  constructor(status: number, code: string, message: string, details: any = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}
