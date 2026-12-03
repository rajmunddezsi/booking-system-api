import { AppError } from "./app-error.js";

export class NotFoundError extends AppError {
  constructor(
    code: string,
    message: string,
  ) {
    super(404, code, message);
  }
}
