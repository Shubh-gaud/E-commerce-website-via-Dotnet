// Admin credential validation and sanitization utilities

export const AdminValidator = {
  // Sanitize username input
  sanitizeUsername: (username) => {
    if (typeof username !== 'string') return '';
    
    return username
      .trim()
      .replace(/[<>'"&]/g, '') // Remove basic HTML injection characters
      .replace(/[^\w\-\.]/g, '') // Only allow alphanumeric, hyphens, dots
      .substring(0, 50); // Limit length
  },

  // Sanitize password input (preserve special chars but remove dangerous ones)
  sanitizePassword: (password) => {
    if (typeof password !== 'string') return '';
    
    return password
      .trim()
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters
      .substring(0, 128); // Limit length
  },

  // Validate username with strong requirements
  validateUsername: (username) => {
    const errors = [];
    
    if (!username || username.trim() === '') {
      errors.push('Username is required');
      return { isValid: false, errors };
    }

    const sanitized = AdminValidator.sanitizeUsername(username);
    
    if (sanitized.length < 3) {
      errors.push('Username must be at least 3 characters long');
    }
    
    if (sanitized.length > 50) {
      errors.push('Username cannot exceed 50 characters');
    }
    
    if (!/^[a-zA-Z0-9][a-zA-Z0-9\-\.]*[a-zA-Z0-9]$/.test(sanitized) && sanitized.length > 1) {
      errors.push('Username must start and end with alphanumeric characters');
    }
    
    if (/[\-\.]{2,}/.test(sanitized)) {
      errors.push('Username cannot contain consecutive hyphens or dots');
    }

    // Check for reserved usernames (but allow our new demo accounts)
    const reservedUsernames = ['admin', 'administrator', 'root', 'system', 'guest', 'test', 'demo'];
    const lowerSanitized = sanitized.toLowerCase();
    if (reservedUsernames.includes(lowerSanitized) && 
        lowerSanitized !== 'shopai-admin' && 
        lowerSanitized !== 'shopai-demo') {
      errors.push('Username is reserved. Please choose a different username');
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: sanitized
    };
  },

  // Validate password with strong requirements
  validatePassword: (password) => {
    const errors = [];
    
    if (!password || password.trim() === '') {
      errors.push('Password is required');
      return { isValid: false, errors };
    }

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (password.length > 128) {
      errors.push('Password cannot exceed 128 characters');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
      errors.push('Password must contain at least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)');
    }

    // Check for common weak patterns
    const weakPatterns = [
      /123456/i,
      /password/i,
      /admin/i,
      /qwerty/i,
      /abc/i,
      /111111/i,
      /000000/i,
      /admin123/i,
      /password123/i,
      /123456789/i,
      /12345678/i
    ];

    if (weakPatterns.some(pattern => pattern.test(password))) {
      errors.push('Password contains common weak patterns. Please choose a stronger password');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Validate both username and password together
  validateCredentials: (username, password) => {
    const usernameValidation = AdminValidator.validateUsername(username);
    const passwordValidation = AdminValidator.validatePassword(password);
    
    const allErrors = [...usernameValidation.errors, ...passwordValidation.errors];

    // Check if password contains username
    if (usernameValidation.isValid && passwordValidation.isValid) {
      const sanitizedUsername = usernameValidation.sanitizedValue;
      if (password.toLowerCase().includes(sanitizedUsername.toLowerCase())) {
        allErrors.push('Password cannot contain the username');
      }
    }

    return {
      isValid: allErrors.length === 0,
      errors: allErrors,
      sanitizedUsername: usernameValidation.sanitizedValue || ''
    };
  },

  // Get password strength indication
  getPasswordStrength: (password) => {
    if (!password) return { level: 0, text: 'No password', color: 'text-gray-400' };

    let score = 0;
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      numbers: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password),
      longLength: password.length >= 12
    };

    score = Object.values(checks).filter(Boolean).length;

    if (score <= 2) return { level: 1, text: 'Weak', color: 'text-red-400' };
    if (score <= 4) return { level: 2, text: 'Medium', color: 'text-yellow-400' };
    if (score <= 5) return { level: 3, text: 'Strong', color: 'text-green-400' };
    return { level: 4, text: 'Very Strong', color: 'text-green-500' };
  }
};

// Helper function to sanitize form data before sending to backend
export const sanitizeAdminLoginData = (formData) => {
  return {
    username: AdminValidator.sanitizeUsername(formData.username),
    password: AdminValidator.sanitizePassword(formData.password)
  };
}; 