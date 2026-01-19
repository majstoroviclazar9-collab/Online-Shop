
const userService = {
    // Initialize users storage
    init() {
        if (!localStorage.getItem('shop_users')) {
            localStorage.setItem('shop_users', JSON.stringify([]));
        }
    },

    // Get all users
    getUsers() {
        this.init();
        return JSON.parse(localStorage.getItem('shop_users')) || [];
    },

    // Find user by email
    findUser(email) {
        const users = this.getUsers();
        return users.find(user => user.email === email.toLowerCase());
    },

    // Create new user
    createUser(userData) {
        const users = this.getUsers();
        const newUser = {
            id: Date.now().toString(),
            ...userData,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('shop_users', JSON.stringify(users));
        return newUser;
    },

    // Update user
    updateUser(userId, updates) {
        let users = this.getUsers();
        const index = users.findIndex(u => u.id === userId);
        
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            localStorage.setItem('shop_users', JSON.stringify(users));
            return users[index];
        }
        
        return null;
    }
};