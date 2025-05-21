// Элементы DOM
const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Переключение между формами
loginTab.addEventListener('click', () => {
    loginTab.classList.add('border-blue-500', 'text-blue-500');
    loginTab.classList.remove('text-gray-400');
    registerTab.classList.remove('border-blue-500', 'text-blue-500');
    registerTab.classList.add('text-gray-400');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
});

registerTab.addEventListener('click', () => {
    registerTab.classList.add('border-blue-500', 'text-blue-500');
    registerTab.classList.remove('text-gray-400');
    loginTab.classList.remove('border-blue-500', 'text-blue-500');
    loginTab.classList.add('text-gray-400');
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
});

// Обработка входа
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(loginForm);
    const data = {
        username: formData.get('username'),
        password: formData.get('password')
    };

    try {
        console.log('[Auth] Отправка запроса на вход:', data);
        const response = await fetch('http://localhost:8085/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error('Неверное имя пользователя или пароль');
        }

        const result = await response.json();
        console.log('[Auth] Получен ответ при входе:', result);
        
        localStorage.setItem('accessToken', result.accessToken);
        localStorage.setItem('refreshToken', result.refreshToken);
        
        console.log('[Auth] Токены сохранены в localStorage');
        console.log('[Auth] accessToken:', localStorage.getItem('accessToken'));
        
        window.location.href = 'index.html';
        console.log('[Auth] Вход выполнен успешно');
    } catch (error) {
        console.error('[Auth] Ошибка при входе:', error);
        alert(error.message);
    }
});

// Обработка регистрации
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(registerForm);
    const username = formData.get('username');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    // Валидация полей
    if (!username || !email || !password || !confirmPassword) {
        alert('Пожалуйста, заполните все поля');
        return;
    }

    if (password !== confirmPassword) {
        alert('Пароли не совпадают');
        return;
    }

    const data = {
        username: username,
        email: email,
        password: password
    };

    try {
        const response = await fetch('http://localhost:8085/registration', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            if (response.status === 400) {
                throw new Error('Пользователь с таким именем или email уже существует');
            }
            throw new Error('Ошибка при регистрации');
        }

        // После успешной регистрации автоматически выполняем вход
        const loginData = {
            username: username,
            password: password
        };

        const loginResponse = await fetch('http://localhost:8085/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });

        if (!loginResponse.ok) {
            throw new Error('Ошибка при автоматическом входе после регистрации');
        }

        const loginResult = await loginResponse.json();
        localStorage.setItem('accessToken', loginResult.accessToken);
        localStorage.setItem('refreshToken', loginResult.refreshToken);
        
        window.location.href = 'index.html';
        console.log('[Auth] Регистрация и вход выполнены успешно');
    } catch (error) {
        alert(error.message);
    }
}); 