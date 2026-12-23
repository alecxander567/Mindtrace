import { accountRepository } from "../repositories/account.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";

export const accountService = {
  async export(userId: string) {
    const account = await accountRepository.exportForUser(userId);
    if (!account) {
      throw new AppError(404, ErrorCode.NotFound, "Account not found.");
    }

    return { exportedAt: new Date().toISOString(), account };
  },

  async remove(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError(404, ErrorCode.NotFound, "Account not found.");
    }

    await accountRepository.deleteUser(userId);
  },
};
