export const validateEmail = (email) => {
  if (!email) return 'Email address is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Please enter a valid email address';
  return '';
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters long';
  return '';
};

export const validateFullName = (name) => {
  if (!name || name.trim().length === 0) return 'Full name is required';
  if (name.trim().length < 2) return 'Full name must be at least 2 characters';
  return '';
};

export const validateAge = (age) => {
  if (!age) return 'Age is required';
  const numAge = Number(age);
  if (isNaN(numAge) || numAge < 10 || numAge > 120) return 'Please enter a valid age (10-120)';
  return '';
};

export const validateHeight = (height) => {
  if (!height) return 'Height is required';
  const num = Number(height);
  if (isNaN(num) || num < 50 || num > 250) return 'Please enter height in cm (50-250)';
  return '';
};

export const validateWeight = (weight) => {
  if (!weight) return 'Weight is required';
  const num = Number(weight);
  if (isNaN(num) || num < 20 || num > 300) return 'Please enter weight in kg (20-300)';
  return '';
};
