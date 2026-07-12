import cloudinary from "../../lib/cloudinary.js";
import { prisma } from "../../lib/prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import logger from "../../utils/logger.js";

type CreateBookInput = {
  title?: string;
  caption?: string;
  rating?: number | string;
  image?: string;
};

type PaginationInput = {
  page?: number | string;
  limit?: number | string;
};

const parseRating = (rating: number | string | undefined) => {
  const parsedRating = Number(rating);

  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw new ApiError(400, "Rating must be an integer between 1 and 5");
  }

  return parsedRating;
};

const parsePaginationValue = (value: number | string | undefined, fallback: number) => {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    return fallback;
  }

  return parsedValue;
};

const getCloudinaryPublicId = (imageUrl: string) => {
  const fileName = imageUrl.split("/").pop();

  return fileName ? fileName.split(".")[0] : null;
};

export const createBook = async (userId: string, { title, caption, rating, image }: CreateBookInput) => {
  if (!image || !title || !caption || rating === undefined) {
    throw new ApiError(400, "Please provide all fields");
  }

  const uploadResponse = await cloudinary.uploader.upload(image);

  const newBook = await prisma.book.create({
    data: {
      title: title.trim(),
      caption: caption.trim(),
      rating: parseRating(rating),
      image: uploadResponse.secure_url,
      userId,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          profileImage: true,
        },
      },
    },
  });

  logger.info(`Book created: ${newBook.id}`);

  return newBook;
};

export const getBooks = async ({ page, limit }: PaginationInput) => {
  const currentPage = parsePaginationValue(page, 1);
  const pageLimit = parsePaginationValue(limit, 2);
  const skip = (currentPage - 1) * pageLimit;

  const [books, totalBooks] = await Promise.all([
    prisma.book.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take: pageLimit,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            profileImage: true,
          },
        },
      },
    }),
    prisma.book.count(),
  ]);

  return {
    books,
    currentPage,
    totalBooks,
    totalPages: Math.ceil(totalBooks / pageLimit),
  };
};

export const getUserBooks = async (userId: string) => {
  return prisma.book.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          profileImage: true,
        },
      },
    },
  });
};

export const deleteBook = async (bookId: string, userId: string) => {
  const book = await prisma.book.findUnique({
    where: { id: bookId },
  });

  if (!book) {
    throw new ApiError(404, "Book not found");
  }

  if (book.userId !== userId) {
    throw new ApiError(401, "Unauthorized");
  }

  if (book.image.includes("cloudinary")) {
    const publicId = getCloudinaryPublicId(book.image);

    if (publicId) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (error) {
        logger.warn(
          error instanceof Error ? error.message : `Failed to delete Cloudinary image for ${book.id}`,
        );
      }
    }
  }

  await prisma.book.delete({ where: { id: bookId } });
  logger.info(`Book deleted: ${bookId}`);

  return { message: "Book deleted successfully" };
};
