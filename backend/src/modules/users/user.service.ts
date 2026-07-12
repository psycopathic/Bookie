import { prisma } from "../../lib/prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { comparePassword, hashPassword } from "../../utils/hash.js";
import logger from "../../utils/logger.js";
import { generateToken } from "../../utils/token.js";

type RegisterUserInput = {
  email?: string;
  username?: string;
  password?: string;
};

type LoginUserInput = {
  email?: string;
  password?: string;
};

const toPublicUser = (user: {
  id: string;
  username: string;
  email: string;
  profileImage: string;
  createdAt: Date;
}) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  profileImage: user.profileImage,
  createdAt: user.createdAt,
});

export const registerUser = async ({ email, username, password }: RegisterUserInput) => {
  if (!username || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  if (password.length < 6) {
    throw new ApiError(400, "Password should be at least 6 characters long");
  }

  if (username.length < 3) {
    throw new ApiError(400, "Username should be at least 3 characters long");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim();

  const [existingEmail, existingUsername] = await Promise.all([
    prisma.user.findUnique({ where: { email: normalizedEmail } }),
    prisma.user.findUnique({ where: { username: normalizedUsername } }),
  ]);

  if (existingEmail) {
    throw new ApiError(400, "Email already exists");
  }

  if (existingUsername) {
    throw new ApiError(400, "Username already exists");
  }

  const profileImage = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(normalizedUsername)}`;
  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      username: normalizedUsername,
      password: hashedPassword,
      profileImage,
    },
  });

  logger.info(`User registered: ${user.id}`);

  return {
    token: generateToken(user.id),
    user: toPublicUser(user),
  };
};

export const loginUser = async ({ email, password }: LoginUserInput) => {
  if (!email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });

  if (!user) {
    throw new ApiError(400, "Invalid credentials");
  }

  const isPasswordCorrect = await comparePassword(password, user.password);

  if (!isPasswordCorrect) {
    throw new ApiError(400, "Invalid credentials");
  }

  logger.info(`User logged in: ${user.id}`);

  return {
    token: generateToken(user.id),
    user: toPublicUser(user),
  };
};
