import { init, read, admin, demo, remove, save } from './db.js'; import { authUI } from './auth.js'; import { games } from './games.js'; import { scores } from './scores.js';
const menu = document.querySelector('#menu'); if (menu) menu.onclick = () => { const nav = document.querySelector('nav ul'); const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', open); };
try { await init(); authUI(); await games(); await scores(); const stats = document.querySelector('#stats'); if (stats) stats.textContent = admin || demo ? `Игр: ${(await read('games')).length}. Рекордов в выборке: ${(await read('scores')).length}.` : 'Доступ только администратору'; } catch (e) { document.querySelector('#auth').textContent = 'Ошибка подключения: ' + e.message; }

const panel = document.querySelector('#admin-panel');

if (panel && admin) {
    panel.hidden = false;

    const items = await read('games');
const average = items.length
    ? items.reduce((sum, game) => sum + Number(game.rating), 0) / items.length
    : 0;

document.querySelector('#stats').textContent +=
    ' Средний рейтинг: ' + average.toFixed(1) + '/10.';
    const tbody = document.querySelector('#admin-games');

    items.forEach(game => {
        const row = tbody.insertRow();
        row.insertCell().textContent = game.id;
        row.insertCell().textContent = game.title;
        row.insertCell().textContent = game.genre;
        row.insertCell().textContent = game.rating + '/10';
        const actions = row.insertCell();

const del = document.createElement('button');
del.textContent = 'Удалить';

del.onclick = async () => {
    if (confirm('Удалить игру?')) {
        try {
            await remove('games', game.id);
            location.reload();
        } catch (e) {
            alert(e.message);
        }
    }
};

const edit = document.createElement('button');
edit.textContent = 'Изменить';

edit.onclick = async () => {
    const title = prompt('Название игры', game.title);
    if (title === null) return;

    const genre = prompt('Жанр', game.genre);
    if (genre === null) return;

    const value = prompt('Рейтинг от 0 до 10', game.rating);
    if (value === null) return;

    const rating = Number(value);

    if (!title.trim() || !genre.trim() || !value.trim() ||
        !Number.isFinite(rating) || rating < 0 || rating > 10) {
        alert('Проверьте введённые данные');
        return;
    }

    try {
        await save('games', { title, genre, rating }, game.id);
        location.reload();
    } catch (e) {
        alert(e.message);
    }
};

actions.appendChild(edit);actions.appendChild(del);
    });
}

const exportBtn = document.querySelector('#export-csv');

if (exportBtn && admin) {
    exportBtn.onclick = async () => {
        const games = await read('games');
        const rows = [['ID', 'Название', 'Жанр', 'Рейтинг', 'Изображение']];

        games.forEach(game => {
            rows.push([game.id, game.title, game.genre, game.rating, game.imageUrl || '']);
        });

        const csv = rows.map(row => row.map(value => {
            let text = String(value);
            if (/^\s*[=+\-@]/.test(text)) text = "'" + text;
            return '"' + text.replaceAll('"', '""') + '"';
        }).join(';')).join('\r\n');

        const blob = new Blob(['\uFEFF', csv], {
            type: 'text/csv;charset=utf-8;'
        });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'games.csv';
        link.click();
    };
}
const adminForm = document.querySelector('#gameForm');

if (adminForm && panel && admin) {
    adminForm.onsubmit = async (e) => {
        e.preventDefault();

        try {
            await save('games', {
                title: adminForm.title.value.trim(),
                genre: adminForm.genre.value.trim(),
                rating: Number(adminForm.rating.value),
                imageUrl: adminForm.imageUrl.value.trim() || 'img/game.svg'
            });

            location.reload();
        } catch (err) {
            alert(err.message);
        }
    };
}
