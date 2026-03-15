export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8;
}

export function isValidLinkedIn(url: string): boolean {
  if (!url) return true; // optional field
  return url.includes('linkedin.com/in/');
}

export function validateRegisterForm(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  countryCode: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.firstName.trim()) errors.firstName = 'First name is required';
  if (!data.lastName.trim()) errors.lastName = 'Last name is required';
  if (!isValidEmail(data.email)) errors.email = 'Enter a valid email address';
  if (!isValidPassword(data.password)) errors.password = 'Password must be at least 8 characters long';
  if (data.password !== data.confirmPassword) errors.confirmPassword = 'Passwords do not match';
  if (!data.countryCode) errors.countryCode = 'Choose a country';

  return errors;
}
