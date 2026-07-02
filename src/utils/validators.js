const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_RE = /^[A-Za-z][A-Za-z\-'\s]*$/;

export const validateUser = (user) => {
  const errors = {};

  if (!user.firstName?.trim()) {
    errors.firstName = 'First name is required';
  } else if (!NAME_RE.test(user.firstName.trim())) {
    errors.firstName = 'Only letters, hyphens, and apostrophes allowed';
  } else if (user.firstName.trim().length > 40) {
    errors.firstName = 'Must be 40 characters or fewer';
  }

  if (!user.lastName?.trim()) {
    errors.lastName = 'Last name is required';
  } else if (!NAME_RE.test(user.lastName.trim())) {
    errors.lastName = 'Only letters, hyphens, and apostrophes allowed';
  } else if (user.lastName.trim().length > 40) {
    errors.lastName = 'Must be 40 characters or fewer';
  }

  if (!user.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!EMAIL_RE.test(user.email.trim())) {
    errors.email = 'Enter a valid email address';
  }

  if (!user.department?.trim()) {
    errors.department = 'Department is required';
  } else if (user.department.trim().length > 60) {
    errors.department = 'Must be 60 characters or fewer';
  }

  return { valid: Object.keys(errors).length === 0, errors };
};
