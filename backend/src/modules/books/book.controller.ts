import type { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { createBook, deleteBook, getBooks, getUserBooks } from "./book.service.js";

const requireUserId = (req: Request) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized");
  }

  return req.user.id;
};

export const create = async (req: Request, res: Response) => {
  const data = await createBook(requireUserId(req), req.body);

  res.status(201).json(new ApiResponse(201, data, "Book created successfully"));
};

export const list = async (req: Request, res: Response) => {
  const data = await getBooks(req.query);

  res.status(200).json(new ApiResponse(200, data));
};

export const listMine = async (req: Request, res: Response) => {
  const data = await getUserBooks(requireUserId(req));

  res.status(200).json(new ApiResponse(200, data));
};

export const remove = async (req: Request, res: Response) => {
  const bookIdValue = req.params.id;
  const bookId = Array.isArray(bookIdValue) ? bookIdValue[0] : bookIdValue;

  if (!bookId) {
    throw new ApiError(400, "Book id is required");
  }

  const data = await deleteBook(bookId, requireUserId(req));

  res.status(200).json(new ApiResponse(200, data));
};
