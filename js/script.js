document.querySelectorAll('.game-card').forEach(card => {
    const button = card.querySelector('button');
    const details = document.getElementById(button.getAttribute('aria-controls'));
    card.addEventListener('click', () => {
        details.hidden = !details.hidden;
        button.setAttribute('aria-expanded', String(!details.hidden));
        button.textContent = details.hidden ? 'Подробнее' : 'Скрыть';
    });
});
