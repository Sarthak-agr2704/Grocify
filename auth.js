// Register
const registerForm = document.getElementById('register-form');
if(registerForm){
    registerForm.addEventListener('submit', function(e){
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;

        let users = JSON.parse(localStorage.getItem('users')) || [];
        if(users.find(u => u.email === email)){
            alert("User already exists!");
            return;
        }

        users.push({ name, email, password, orders: [] });
        localStorage.setItem('users', JSON.stringify(users));
        alert("Registration successful!");
        window.location.href = "login.html";
    });
}

// Login
const loginForm = document.getElementById('login-form');
if(loginForm){
    loginForm.addEventListener('submit', function(e){
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        let users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email && u.password === password);
        if(user){
            localStorage.setItem('currentUser', JSON.stringify(user));
            alert("Login successful!");
            window.location.href = "index.html";
        } else {
            alert("Invalid email or password!");
        }
    });
}

// Toggle password for register form
const showRegPassword = document.getElementById("show-reg-password");
if(showRegPassword){
    showRegPassword.addEventListener("change", () => {
        const pwd = document.getElementById("reg-password");
        pwd.type = showRegPassword.checked ? "text" : "password";
    });
}

// Toggle password for login form
const showLoginPassword = document.getElementById("show-login-password");
if(showLoginPassword){
    showLoginPassword.addEventListener("change", () => {
        const pwd = document.getElementById("login-password");
        pwd.type = showLoginPassword.checked ? "text" : "password";
    });
}
