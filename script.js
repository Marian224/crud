const API_URL = "https://jsonplaceholder.typicode.com/posts";

// Елементи DOM
const postsContainer = document.getElementById("posts-container");
const loadPostsBtn = document.getElementById("load-posts-btn");
const postForm = document.getElementById("post-form");
const postIdInput = document.getElementById("post-id");
const postAuthorInput = document.getElementById("post-author");
const postBodyInput = document.getElementById("post-body");
const formTitle = document.getElementById("form-title");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");

let localPosts = [];

function fetchPosts() {
    postsContainer.innerHTML = '<p class="placeholder-text">Завантаження потів...</p>';

    fetch(`${API_URL}?_limit=4`)
        .then(response => response.json())
        .then(posts => {
            localPosts = posts.map(p => ({
                id: p.id,
                author: p.title || `Користувач #${p.userId}`,
                body: p.body
            }));
            renderPosts();
        })
        .catch(error => {
            console.error("Помилка GET-запису:", error);
            postsContainer.innerHTML = `<p style="color: #dc262626: text-align: center;">Сталася помилка при завантажені</p>`;
        });
}

function renderPosts() {
    if (localPosts.length === 0) {
        postsContainer.innerHTML = '<p class="placeholder-text">Стрічка порожня.</p>';
        return;
    }

    postsContainer.innerHTML = localPosts.map(post => `
        <div class="post-card">
        <div class="post-content">
        <h3>Автор: ${post.author}</h3>
        <p>${post.body}</p>
        <span class="post-id-tag">ID: ${post.id}</span>
        </div>
        <div class="post-actions">
        <button onclick="prepareUpdate(${post.id})" class="btn btn-warning">Редагувати (PATCH)</button>
        <button onclick="deletePost(${post.id})" class="btn btn-danger">Видалити (DELETE)</button>
        </div>
        </div>
        `).join('');
}

postForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const id = postIdInput.value;
    const author = postAuthorInput.value;
    const body = postBodyInput.value;

    if (id) {
        const postToUpdate = { id: Number(id), body };

        fetch(`${API_URL}/${id}`, {
            method: "PATCH",
            body: JSON.stringify(postToUpdate),
            headers: { "content-type": "application/json; charset=UTF-8" }
        })
            .then(response => response.json())
            .then(updatedPost => {
                console.log("Успішний PATCH-запит! Відповідь сервера:", updatePost);

                localPosts = localPosts.map(p => p.id === updatedPost.id ? { ...p, body: updatedPost.body } : p);
                renderPosts();
                resetForm();
                alert(`Пост ${id} успішно оновлено методом PATCH!`);
            })
            .catch(error => console.error("Помилка PATCH-запиту:", error));
    } else {
        const postToAdd = { author: author, body: body };

        fetch(API_URL, {
            method: "POST",
            body: JSON.stringify(postToAdd),
            headers: { "content-type": "application/json; charset=UTF-8" }
        })
            .then(response => response.json())
            .then(createdPost => {
                console.log("Успішний POST-запит! Відповідь сервера:", createdPost);

                const uiPost = {
                    id: createdPost.id,
                    author: createdPost.author,
                    body: createdPost.body
                };

                localPosts.unshift(uiPost);
                renderPosts();
                resetForm();
                alert("Новий post створено методом POST!");
            })
            .catch(error => console.error("Помилка POST-запиту:", error));
    }
});

window.prepareUpdate = function (id) {
    const post = localPosts.find(p => p.id === id);
    if (!post) return;

    postIdInput.value = post.id;
    postAuthorInput.value = post.author;
    postAuthorInput.disabled = true;
    postBodyInput.value = post.body;

    formTitle.innerText = `Редагувати пост ${id} (PATCH)`;
    submitBtn.innerText = "Зберегти зміни";
    cancelBtn.classList.remove("hidden");
};

function resetForm() {
    postIdInput.value = "";
    postForm.reset();
    postAuthorInput.disabled = false;
    formTitle.innerText = "Створити новий пост (POST)";
    submitBtn.innerText = "Надіслати запит";
    canelbtn.classList.add("hidden");
}

cancelBtn.addEventListener("click", resetForm);


window.deletePost = function (id) {
    if (confirm(`Ви впевнені, що хочете видалити пост ${id}?`)) {
        fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        })
        .then(response => {
            console.log(`Успішний DELETE-запит для ID ${id}. Статус:`, response.status);

            localPosts = localPosts.filter(p => p.id !== id);
            renderPosts();
            alert(`Пост ${id} видалено з  сервера за допомогою DELETE!`);
        })
        .catch(error => console.error("Помилка DELETE-запиту:", error));
    }        
};

loadPostsBtn.addEventListener("click", fetchPosts);

fetchPosts();
