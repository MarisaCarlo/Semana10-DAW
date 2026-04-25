// REGISTRO
const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        alert('Usuario registrado');
    });
}


// LOGIN
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        const res = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        localStorage.setItem('jwt', data.token);

        window.location.href = '/tareas.html';
    });
}


// CREAR TAREA
const taskForm = document.getElementById('taskForm');

if (taskForm) {
    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;

        await fetch('/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('jwt')}`
            },
            body: JSON.stringify({
                title,
                description
            })
        });

        loadTasks();
    });
}


// VER TAREAS
async function loadTasks() {
    const token = localStorage.getItem('jwt');

    const res = await fetch('/api/tareas', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const tareas = await res.json();

    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';

    tareas.forEach(tarea => {
        const tareaElement = document.createElement('li');
        tareaElement.textContent =
            tarea.title + " - " + tarea.description;

        taskList.appendChild(tareaElement);
    });
}

// cargar tareas automáticamente
if (document.getElementById('taskList')) {
    loadTasks();
}