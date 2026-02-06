// Input validation and sanitization utilities

export const InputSanitizer = {
  // Remove HTML tags and encode special characters
  sanitizeInput: (input) => {
    if (typeof input !== 'string') return '';
    
    return input
      .trim()
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ''); // Remove control characters
  },

  // Sanitize names (letters, spaces, hyphens, periods, apostrophes)
  sanitizeName: (name) => {
    if (typeof name !== 'string') return '';
    
    return name
      .trim()
      .replace(/[^a-zA-Z\s\-\.']/g, '')
      .replace(/\s+/g, ' '); // Replace multiple spaces with single space
  },

  // Sanitize email addresses
  sanitizeEmail: (email) => {
    if (typeof email !== 'string') return '';
    
    return email
      .trim()
      .toLowerCase()
      .replace(/[^\w@.-]/g, '');
  },

  // Sanitize phone numbers
  sanitizePhone: (phone) => {
    if (typeof phone !== 'string') return '';
    
    return phone
      .trim()
      .replace(/[^\d\s\-\(\)\+]/g, '');
  },

  // Sanitize addresses
  sanitizeAddress: (address) => {
    if (typeof address !== 'string') return '';
    
    return address
      .trim()
      .replace(/[^a-zA-Z0-9\s\-\.,#]/g, '')
      .replace(/\s+/g, ' ');
  },

  // Sanitize ZIP codes
  sanitizeZipCode: (zipCode) => {
    if (typeof zipCode !== 'string') return '';
    
    return zipCode
      .trim()
      .toUpperCase()
      .replace(/[^a-zA-Z0-9\s\-]/g, '');
  },

  // Sanitize quantity (ensure it's a valid integer between 1-100)
  sanitizeQuantity: (quantity, maxAllowed = 100) => {
    // Handle string inputs
    if (typeof quantity === 'string') {
      quantity = quantity.trim();
      if (quantity === '') return 1; // Default to 1 for empty input
    }
    
    const numValue = parseInt(quantity);
    
    // Return 1 for invalid numbers
    if (isNaN(numValue)) return 1;
    
    // Clamp between 1 and the maximum allowed
    return Math.max(1, Math.min(numValue, Math.min(100, maxAllowed)));
  }
};

export const Validators = {
  // Email validation
  email: (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const errors = [];
    
    if (!email || email.trim() === '') {
      errors.push('Email is required');
    } else if (email.length > 100) {
      errors.push('Email cannot exceed 100 characters');
    } else if (!emailRegex.test(email)) {
      errors.push('Please enter a valid email address');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Name validation
  name: (name) => {
    const nameRegex = /^[a-zA-Z\s\-\.']+$/;
    const errors = [];
    
    if (!name || name.trim() === '') {
      errors.push('Name is required');
    } else if (name.length < 2) {
      errors.push('Name must be at least 2 characters');
    } else if (name.length > 100) {
      errors.push('Name cannot exceed 100 characters');
    } else if (!nameRegex.test(name)) {
      errors.push('Name can only contain letters, spaces, hyphens, periods, and apostrophes');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Phone validation
  phone: (phone) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const errors = [];
    
    if (!phone || phone.trim() === '') {
      errors.push('Phone number is required');
    } else if (phone.length > 20) {
      errors.push('Phone number cannot exceed 20 characters');
    } else {
      // Remove formatting for validation
      const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
      if (!phoneRegex.test(cleanPhone)) {
        errors.push('Please enter a valid phone number');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Address validation
  address: (address) => {
    const addressRegex = /^[a-zA-Z0-9\s\-\.,#]+$/;
    const errors = [];
    
    if (!address || address.trim() === '') {
      errors.push('Address is required');
    } else if (address.length < 5) {
      errors.push('Address must be at least 5 characters');
    } else if (address.length > 500) {
      errors.push('Address cannot exceed 500 characters');
    } else if (!addressRegex.test(address)) {
      errors.push('Address contains invalid characters');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // City validation
  city: (city) => {
    const cityRegex = /^[a-zA-Z\s\-\.']+$/;
    const errors = [];
    
    if (!city || city.trim() === '') {
      errors.push('City is required');
    } else if (city.length < 2) {
      errors.push('City must be at least 2 characters');
    } else if (city.length > 100) {
      errors.push('City cannot exceed 100 characters');
    } else if (!cityRegex.test(city)) {
      errors.push('City can only contain letters, spaces, hyphens, periods, and apostrophes');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // State validation
  state: (state) => {
    const stateRegex = /^[a-zA-Z\s\-\.]+$/;
    const errors = [];
    
    if (!state || state.trim() === '') {
      errors.push('State is required');
    } else if (state.length < 2) {
      errors.push('State must be at least 2 characters');
    } else if (state.length > 50) {
      errors.push('State cannot exceed 50 characters');
    } else if (!stateRegex.test(state)) {
      errors.push('State can only contain letters, spaces, hyphens, and periods');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Quantity validation
  quantity: (quantity, maxAllowed = 100) => {
    const errors = [];
    
    if (quantity === '' || quantity === null || quantity === undefined) {
      errors.push('Quantity is required');
    } else {
      const numValue = parseInt(quantity);
      if (isNaN(numValue)) {
        errors.push('Quantity must be a valid number');
      } else if (numValue < 1) {
        errors.push('Quantity must be at least 1');
      } else if (numValue > 100) {
        errors.push('Quantity cannot exceed 100');
      } else if (numValue > maxAllowed) {
        errors.push(`Quantity cannot exceed ${maxAllowed} (available stock)`);
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // ZIP code validation
  zipCode: (zipCode) => {
    const zipRegex = /^[a-zA-Z0-9\s\-]+$/;
    const errors = [];
    
    if (!zipCode || zipCode.trim() === '') {
      errors.push('ZIP code is required');
    } else if (zipCode.length > 20) {
      errors.push('ZIP code cannot exceed 20 characters');
    } else if (!zipRegex.test(zipCode)) {
      errors.push('Please enter a valid ZIP/postal code');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Country validation
  country: (country) => {
    const validCountries = ['US', 'CA', 'UK', 'AU'];
    const errors = [];
    
    if (!country || country.trim() === '') {
      errors.push('Country is required');
    } else if (!validCountries.includes(country)) {
      errors.push('Please select a valid country');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

// Validate entire form
export const validateForm = (formData) => {
  const validationResults = {
    firstName: Validators.name(formData.firstName),
    lastName: Validators.name(formData.lastName),
    email: Validators.email(formData.email),
    phone: Validators.phone(formData.phone),
    address: Validators.address(formData.address),
    city: Validators.city(formData.city),
    state: Validators.state(formData.state),
    zipCode: Validators.zipCode(formData.zipCode),
    country: Validators.country(formData.country)
  };

  const isFormValid = Object.values(validationResults).every(result => result.isValid);
  
  return {
    isValid: isFormValid,
    results: validationResults
  };
};

// Sanitize entire form
export const sanitizeFormData = (formData) => {
  return {
    firstName: InputSanitizer.sanitizeName(formData.firstName),
    lastName: InputSanitizer.sanitizeName(formData.lastName),
    email: InputSanitizer.sanitizeEmail(formData.email),
    phone: InputSanitizer.sanitizePhone(formData.phone),
    address: InputSanitizer.sanitizeAddress(formData.address),
    city: InputSanitizer.sanitizeName(formData.city),
    state: InputSanitizer.sanitizeName(formData.state),
    zipCode: InputSanitizer.sanitizeZipCode(formData.zipCode),
    country: formData.country?.trim().toUpperCase() || ''
  };
}; 