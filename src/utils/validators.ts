export type ValidationErrors = Record<string, string>;

export function validateRequired(value: string, fieldName: string): string | null {
  if (!value || value.trim().length === 0) {
    return `Oops! Please enter your ${fieldName} 😊`;
  }
  return null;
}

export function validateEmail(value: string): string | null {
  if (!value || value.trim().length === 0) {
    return `Oops! Please enter your email 😊`;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value.trim())) {
    return `Hmm, that email doesn't look quite right 🤔`;
  }
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) {
    return `Oops! Please create a password 😊`;
  }
  if (value.length < 8) {
    return `Password needs at least 8 characters 🔐`;
  }
  return null;
}

export function validateConfirmPassword(password: string, confirm: string): string | null {
  if (!confirm) {
    return `Oops! Please confirm your password 😊`;
  }
  if (password !== confirm) {
    return `Passwords don't match! Try again 🔑`;
  }
  return null;
}

export function validateAge(value: string): string | null {
  if (!value || value.trim().length === 0) {
    return `Oops! Please enter the age 😊`;
  }
  const num = Number(value);
  if (!Number.isFinite(num) || !Number.isInteger(num)) {
    return `Age should be a whole number 🎂`;
  }
  if (num < 3 || num > 18) {
    return `Age should be between 3 and 18 🌈`;
  }
  return null;
}

export function validateTerms(checked: boolean): string | null {
  if (!checked) {
    return `Please agree to the Terms to continue 📜`;
  }
  return null;
}

export function validateName(value: string, fieldName = "name"): string | null {
  if (!value || value.trim().length === 0) {
    return `Oops! Please enter your ${fieldName} 😊`;
  }
  if (value.trim().length < 2) {
    return `${fieldName[0]!.toUpperCase()}${fieldName.slice(1)} should be at least 2 letters ✨`;
  }
  return null;
}

export function validateInstitution(value: string): string | null {
  if (!value || value.trim().length === 0) {
    return `Oops! Please enter the institution name 🏫`;
  }
  return null;
}
