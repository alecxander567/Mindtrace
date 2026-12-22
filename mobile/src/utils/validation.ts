const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface LoginErrors {
  email?: string;
  password?: string;
}

export interface RegisterErrors extends LoginErrors {
  confirmPassword?: string;
}

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (!value) {
    return "Email is required.";
  }
  if (!EMAIL_PATTERN.test(value)) {
    return "Enter a valid email address.";
  }
  return undefined;
}

export function validateLogin(input: { email: string; password: string }): LoginErrors {
  return {
    email: validateEmail(input.email),
    password: input.password ? undefined : "Password is required.",
  };
}

export function validateRegister(input: {
  email: string;
  password: string;
  confirmPassword: string;
}): RegisterErrors {
  const password = !input.password
    ? "Password is required."
    : input.password.length < 10
      ? "Password must be at least 10 characters."
      : input.password.length > 128
        ? "Password must be at most 128 characters."
        : undefined;

  return {
    email: validateEmail(input.email),
    password,
    confirmPassword:
      input.confirmPassword === input.password ? undefined : "Passwords do not match.",
  };
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some((value: unknown) => value !== undefined);
}
