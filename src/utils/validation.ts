// Form checks for the Login and Sign up screens.
// Each function returns an error message, or null when the value is fine.
// Messages are written to be calm and helpful, never blaming.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Please enter your email.';
  if (!EMAIL_PATTERN.test(value)) return 'That email doesn’t look quite right.';
  return null;
}

// Login only checks that a password was entered; strength rules apply at sign-up.
export function validateLoginPassword(password: string): string | null {
  if (!password) return 'Please enter your password.';
  return null;
}

export function validateNewPassword(password: string): string | null {
  if (!password) return 'Please choose a password.';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Include at least one letter and one number.';
  }
  return null;
}

export function validatePasswordMatch(
  password: string,
  confirm: string
): string | null {
  if (!confirm) return 'Please type your password again.';
  if (password !== confirm) return 'The passwords don’t match yet.';
  return null;
}
