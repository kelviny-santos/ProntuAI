export class ValidationUtils {
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validatePassword(password: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (password.length < 6) {
      errors.push('Senha deve ter pelo menos 6 caracteres');
    }

    if (!/[A-Za-z]/.test(password)) {
      errors.push('Senha deve conter pelo menos uma letra');
    }

    if (!/\d/.test(password)) {
      errors.push('Senha deve conter pelo menos um número');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  static validateCRM(crm: string): boolean {
    // Basic CRM validation (numbers and state)
    const crmRegex = /^\d{4,6}\/[A-Z]{2}$/;
    return crmRegex.test(crm);
  }

  static validatePhone(phone: string): boolean {
    // Brazilian phone number validation
    const phoneRegex = /^(\+55\s?)?\(?[1-9]{2}\)?\s?9?\d{4}-?\d{4}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  }

  static formatPhone(phone: string): string {
    // Format phone number for display
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    } else if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    }
    
    return phone;
  }

  static formatCRM(crm: string): string {
    // Format CRM for display
    const cleaned = crm.replace(/\D/g, '');
    if (cleaned.length >= 4) {
      return `${cleaned.slice(0, -2)}/${crm.slice(-2).toUpperCase()}`;
    }
    return crm.toUpperCase();
  }
}