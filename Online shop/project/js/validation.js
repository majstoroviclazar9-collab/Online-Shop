
const validator = {
    // Check if email is valid
    isEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    // Check if password is strong enough
    isPasswordStrong(password) {
        return password.length >= 6;
    },

    // Check if name is valid
    isNameValid(name) {
        return name && name.trim().length >= 2;
    },

    // Validate login form
    validateLogin(email, password) {
        const errors = [];
        
        if (!this.isEmail(email)) {
            errors.push('Invalid email address');
        }
        
        if (!this.isPasswordStrong(password)) {
            errors.push('Password must be at least 6 characters');
        }
        
        return errors;
    },

    // Validate registration form
    validateRegister(name, email, password, confirmPassword) {
        const errors = [];
        
        if (!this.isNameValid(name)) {
            errors.push('Name must be at least 2 characters');
        }
        
        if (!this.isEmail(email)) {
            errors.push('Invalid email address');
        }
        
        if (!this.isPasswordStrong(password)) {
            errors.push('Password must be at least 6 characters');
        }
        
        if (password !== confirmPassword) {
            errors.push('Passwords do not match');
        }
        
        return errors;
    }
};