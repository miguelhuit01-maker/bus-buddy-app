import { useState, useCallback } from 'react';

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}

interface ValidationResult {
  isValid: boolean;
  error: string | null;
}

interface UseFormValidationOptions {
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

export const useFormValidation = (
  initialValue: any,
  rules: ValidationRule,
  options: UseFormValidationOptions = {}
) => {
  const { validateOnChange = true, validateOnBlur = true } = options;
  
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [isTouched, setIsTouched] = useState(false);
  const [isValid, setIsValid] = useState(true);

  const validate = useCallback((val: any): ValidationResult => {
    // Skip validation for empty values if not required
    if (!val && !rules.required) {
      return { isValid: true, error: null };
    }

    // Required validation
    if (rules.required && (!val || (typeof val === 'string' && val.trim() === ''))) {
      return { isValid: false, error: 'This field is required' };
    }

    // Min length validation
    if (rules.minLength && val && val.length < rules.minLength) {
      return { isValid: false, error: `Minimum length is ${rules.minLength} characters` };
    }

    // Max length validation
    if (rules.maxLength && val && val.length > rules.maxLength) {
      return { isValid: false, error: `Maximum length is ${rules.maxLength} characters` };
    }

    // Pattern validation
    if (rules.pattern && val && !rules.pattern.test(val)) {
      return { isValid: false, error: 'Invalid format' };
    }

    // Custom validation
    if (rules.custom) {
      const customError = rules.custom(val);
      if (customError) {
        return { isValid: false, error: customError };
      }
    }

    return { isValid: true, error: null };
  }, [rules]);

  const handleChange = useCallback((newValue: any) => {
    setValue(newValue);
    
    if (validateOnChange) {
      const result = validate(newValue);
      setError(result.error);
      setIsValid(result.isValid);
    }
  }, [validate, validateOnChange]);

  const handleBlur = useCallback(() => {
    setIsTouched(true);
    
    if (validateOnBlur) {
      const result = validate(value);
      setError(result.error);
      setIsValid(result.isValid);
    }
  }, [validate, value, validateOnBlur]);

  const reset = useCallback(() => {
    setValue(initialValue);
    setError(null);
    setIsTouched(false);
    setIsValid(true);
  }, [initialValue]);

  const setCustomError = useCallback((customError: string | null) => {
    setError(customError);
    setIsValid(!customError);
  }, []);

  return {
    value,
    error,
    isValid,
    isTouched,
    setValue,
    handleChange,
    handleBlur,
    reset,
    setCustomError
  };
};

// Common validation rules
export const validationRules = {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    custom: (value: string) => {
      if (value && !value.includes('@')) {
        return 'Please enter a valid email address';
      }
      return null;
    }
  },
  password: {
    required: true,
    minLength: 6,
    custom: (value: string) => {
      if (value && value.length > 0 && value.length < 6) {
        return 'Password must be at least 6 characters long';
      }
      return null;
    }
  },
  name: {
    required: true,
    minLength: 2,
    pattern: /^[a-zA-Z\s]+$/,
    custom: (value: string) => {
      if (value && value.length > 0 && !/^[a-zA-Z\s]+$/.test(value)) {
        return 'Name can only contain letters and spaces';
      }
      return null;
    }
  },
  phone: {
    pattern: /^\+?[\d\s\-\(\)]{10,}$/,
    custom: (value: string) => {
      if (value && value.length > 0 && !/^\+?[\d\s\-\(\)]{10,}$/.test(value)) {
        return 'Please enter a valid phone number';
      }
      return null;
    }
  }
};

// Hook for multiple field validation
export const useFormValidationGroup = (fields: Record<string, { value: any; rules: ValidationRule }>) => {
  const [fieldStates, setFieldStates] = useState(() => 
    Object.keys(fields).reduce((acc, key) => {
      acc[key] = useFormValidation(fields[key].value, fields[key].rules);
      return acc;
    }, {} as Record<string, ReturnType<typeof useFormValidation>>)
  );

  const validateAll = useCallback(() => {
    let allValid = true;
    const newFieldStates = { ...fieldStates };

    Object.keys(newFieldStates).forEach(key => {
      // Re-validate each field using its rules
      const fieldRules = fields[key].rules;
      const fieldValue = newFieldStates[key].value;
      
      // Use the same validation logic as the individual hook
      let result: ValidationResult = { isValid: true, error: null };
      
      // Skip validation for empty values if not required
      if (!fieldValue && !fieldRules.required) {
        result = { isValid: true, error: null };
      }
      // Required validation
      else if (fieldRules.required && (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === ''))) {
        result = { isValid: false, error: 'This field is required' };
      }
      // Min length validation
      else if (fieldRules.minLength && fieldValue && fieldValue.length < fieldRules.minLength) {
        result = { isValid: false, error: `Minimum length is ${fieldRules.minLength} characters` };
      }
      // Max length validation
      else if (fieldRules.maxLength && fieldValue && fieldValue.length > fieldRules.maxLength) {
        result = { isValid: false, error: `Maximum length is ${fieldRules.maxLength} characters` };
      }
      // Pattern validation
      else if (fieldRules.pattern && fieldValue && !fieldRules.pattern.test(fieldValue)) {
        result = { isValid: false, error: 'Invalid format' };
      }
      // Custom validation
      else if (fieldRules.custom) {
        const customError = fieldRules.custom(fieldValue);
        if (customError) {
          result = { isValid: false, error: customError };
        }
      }

      newFieldStates[key].setCustomError(result.error);
      
      if (!result.isValid) {
        allValid = false;
      }
    });

    setFieldStates(newFieldStates);
    return allValid;
  }, [fieldStates, fields]);

  const resetAll = useCallback(() => {
    const newFieldStates = { ...fieldStates };
    Object.keys(newFieldStates).forEach(key => {
      newFieldStates[key].reset();
    });
    setFieldStates(newFieldStates);
  }, [fieldStates]);

  const getFieldValue = useCallback((key: string) => {
    return fieldStates[key]?.value;
  }, [fieldStates]);

  const setFieldValue = useCallback((key: string, value: any) => {
    const newFieldStates = { ...fieldStates };
    newFieldStates[key].setValue(value);
    setFieldStates(newFieldStates);
  }, [fieldStates]);

  const getFieldError = useCallback((key: string) => {
    return fieldStates[key]?.error;
  }, [fieldStates]);

  const isFieldValid = useCallback((key: string) => {
    return fieldStates[key]?.isValid;
  }, [fieldStates]);

  const isFormValid = useCallback(() => {
    return Object.values(fieldStates).every(state => state.isValid);
  }, [fieldStates]);

  return {
    fields: fieldStates,
    validateAll,
    resetAll,
    getFieldValue,
    setFieldValue,
    getFieldError,
    isFieldValid,
    isFormValid
  };
};
