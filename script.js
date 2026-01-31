"use strict";

// Cookie Value
function getAuthToken() {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; authToken=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}


// Registering
const registerUser = async (username, password) => {
    try {
        const response = await fetch('http://localhost:3000/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            alert('User registered! Now try logging in.');
        } else {
            alert('Error: ' + data.error);
        }
    } catch (err) {
        console.error('Network error:', err);
    }
};

document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const { username, password } = Object.fromEntries(formData.entries());
    
    await registerUser(username, password);
});

// Logging in
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const credentials = Object.fromEntries(formData.entries());

    const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
    });

    const result = await response.json();

    if (response.ok && result.token) {
        document.cookie = `authToken=${result.token}; path=/; samesite=strict`;
        alert('Logged in successfully!');
        document.getElementById('todo-section').style.display = 'block';
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('register-form').style.display = 'none';
        document.getElementById('register-title').style.display = 'none';
        document.getElementById('login-title').style.display = 'none';
        document.getElementById('logout-btn').style.display = 'block';

        loadTodos();
    } else {
        alert('Login failed: ' + (result.error || 'Check credentials'));
    }
});

//Loading List
async function loadTodos() {
    const token = getAuthToken();
    const response = await fetch('http://localhost:3000/todos', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const todos = await response.json();
    const list = document.getElementById('todo-list');
    list.innerHTML = "";

    todos.forEach(todo => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div style="${todo.completed ? 'text-decoration: line-through' : ''}">
                <strong>${todo.title}</strong> - ${todo.description}
            </div>
            <button onclick="deleteTodo('${todo.id}')">Delete</button>
            <button onclick="prepareEdit('${todo.id}', '${todo.title}', '${todo.description}', ${todo.completed})">Edit</button>
            <button onclick="toggleComplete('${todo.id}', ${todo.completed})">
                ${todo.completed ? 'Undo' : 'Complete'}
            </button>
        `;
        list.appendChild(li);
    });
}

//Create and edit todo
document.getElementById('todo-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = getAuthToken();
    const id = document.getElementById('todo-id').value;
    const title = document.getElementById('todo-title').value;
    const description = document.getElementById('todo-desc').value;

    const method = id ? 'PUT' : 'POST';
    const url = id ? `http://localhost:3000/todos/${id}` : 'http://localhost:3000/todos';

    const response = await fetch(url, {
        method: method,
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description })
    });

    if (response.ok) {
        e.target.reset();
        document.getElementById('todo-id').value = "";
        resetTodoForm();
        loadTodos();
    }
});

//Delete todo
async function deleteTodo(id) {
    const token = getAuthToken();
    await fetch(`http://localhost:3000/todos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    loadTodos();
}

//Check off todo
async function toggleComplete(id, currentStatus) {
    const token = getAuthToken();
    await fetch(`http://localhost:3000/todos/${id}`, {
        method: 'PUT',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ completed: !currentStatus })
    });
    loadTodos();
}

// Editing
function prepareEdit(id, title, description) {
    document.getElementById('todo-id').value = id;
    document.getElementById('todo-title').value = title;
    document.getElementById('todo-desc').value = description;
    document.getElementById('todo-submit-btn').innerText = "Update Todo";
    document.getElementById('cancel-edit').style.display = "inline-block";
}
const resetTodoForm = () => {
    document.getElementById('todo-id').value = "";
    document.getElementById('todo-form').reset();    
    document.getElementById('todo-submit-btn').innerText = "Add Todo";
    document.getElementById('cancel-edit').style.display = "none";
};
document.getElementById('cancel-edit').addEventListener('click', resetTodoForm);

//Logout
document.getElementById('logout-btn').addEventListener('click', () => {
    document.cookie = "authToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    alert("You have been logged out.");
    location.reload();

});