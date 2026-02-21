import type { Response } from "express";

export function sendRes<T>(
  res: Response,
  statusCode: number,
  data: T | null = null,
  message = "Success",
) {
  return res.status(statusCode).json({
    success: statusCode < 400,
    message,
    data,
  });
}
