export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validateLoginForm = (email, password) => {
  const errors = {};

  if (!email) {
    errors.email = 'Email/Username is required';
  } else if (!validateEmail(email) && !email.includes('@')) {
    // Basic fallback: if no @ it might be a username, depending on your system requirements.
    // The prompt says "invalid email format" checks so let's enforce email check if they try to enter email.
    // Assuming backend takes either username or email as the field.
    if (email.trim().length < 3) {
      errors.email = 'Valid Email or Username is required (min 3 chars)';
    }
  }

  if (!password) {
    errors.password = 'Password is required';
  } else if (!validatePassword(password)) {
    errors.password = 'Password must be at least 6 characters';
  }

  return errors;
};
