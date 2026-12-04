export const validateRequired = (value) => {
  return value && String(value).trim() ? '' : 'Trường này là bắt buộc';
};

export const validateEmail = (value) => {
  if (!value) {
    return 'Email là bắt buộc';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(value) ? '' : 'Email không hợp lệ';
};

export const validatePassword = (value) => {
  if (!value) {
    return 'Mật khẩu là bắt buộc';
  }

  if (value.length < 8) {
    return 'Mật khẩu phải có ít nhất 8 ký tự';
  }

  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/.test(value)
    ? ''
    : 'Mật khẩu cần chữ hoa, chữ thường và số';
};

export const validatePasswordConfirmation = (password, confirmPassword) => {
  if (!confirmPassword) {
    return 'Vui lòng nhập lại mật khẩu';
  }

  return password === confirmPassword ? '' : 'Mật khẩu nhập lại không khớp';
};

