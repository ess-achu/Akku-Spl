const messages = [
    { text: "Congratulations on your graduation mone🫂!!! You’re the weirdest, funniest, most charming human I’ve ever lived with, and I love you for that. Be the otta mind girl always, but also be kind to yourself. Grow, heal, and keep adding colour to everyone’s life,including your own.....So proud of you always 💫", author: "Dr. Kunnuppy" },
    { text: "My shuttumani going to make some  special things, congratulations akkumolee👣", author: "Anurag" },
    { text: "Congratulations on your convocation You’ve officially upgraded from stressed student to stressed graduate. The struggle was real, but you made it—now let’s celebrate before life asks for experience 😆🎓.love you kuttappii♥️🥰😍", author: "Athulya" },
    { text: "Congrats, little sis! So incredibly proud of you for graduating; your hard work paid off, and you're a star ready to shine in your next big adventure – the future's yours, go get it!!!!!!!!Love you…….", author: "Anju" },
    { text: "Congratulations on your graduation Vavee!! Really proud of your milestone. And now moving on to the next chapter: Survival + Graduation at ASP", author: "Krishnan" },
    { text: "❤️Heyy Champ🫂..uu graduated!!!..Time too party 🥳😘...Next stop : Asp🤭", author: "Gowri" },
    { text: "Congratulations on your graduation! 🎓 Wishing you success in everything you do ahead", author: "Athul" },
    { text: "Congratulations on your graduation, this is just the beginning of a beautiful journey, wishing you a bright life as your smile 😊!", author: "Aparna" },
    { text: "Congratulations on your graduation! 🥳 Wishing you all the best for your future.", author: "Hari" },
    // { text: "Congratulations on your graduation mone🫂!!! You’re the weirdest, funniest, most charming human I’ve ever lived with, and I love you for that. Be the otta mind girl always, but also be kind to yourself. Grow, heal, and keep adding colour to everyone’s life,including your own.....So proud of you always 💫", author: "Dr. Kunnuppy" },
    { text: "Hey, congrats on ur graduation✨ keep cookin🤛🏾", author: "Aswin" },
];

const container = document.getElementById('floating-container');

// Helper to get random number
const random = (min, max) => Math.random() * (max - min) + min;

// Basic collision detection logic
const placedRects = [];

// Helper to check if two rects intersect
function isOverlapping(rect1, rect2) {
    return !(
        rect1.right < rect2.left ||
        rect1.left > rect2.right ||
        rect1.bottom < rect2.top ||
        rect1.top > rect2.bottom
    );
}

// Get center "forbidden" zone (measure the actual center content)
function getCenterRect() {
    const centerEl = document.querySelector('.center-content');
    if (!centerEl) {
        // Fallback if element not found
        const width = Math.min(650, window.innerWidth * 0.85);
        const height = Math.min(450, window.innerHeight * 0.7);
        const left = (window.innerWidth - width) / 2;
        const top = (window.innerHeight - height) / 2;
        return { left, top, right: left + width, bottom: top + height };
    }

    const rect = centerEl.getBoundingClientRect();
    // Add some padding around the center content
    const padding = 30;
    return {
        left: rect.left - padding,
        top: rect.top - padding,
        right: rect.right + padding,
        bottom: rect.bottom + padding
    };
}

function createMessage(msg, index) {
    // Create element first to measure it
    const el = document.createElement('div');
    el.classList.add('message-card');
    el.innerHTML = `
        <p class="message-text">"${msg.text}"</p>
        <span class="message-author">- ${msg.author}</span>
    `;

    // Set initial styles to make it measurable but invisible if needed
    // (CSS handles opacity: 0 via animation, but we position it offscreen/top-left first)
    // Actually, we just need to append it to Measure dimensions.
    // We can allow it to render at 0,0, measure, then move it.

    container.appendChild(el);

    // Measure dimensions
    const rect = el.getBoundingClientRect();
    const cardW = rect.width;
    const cardH = rect.height;

    // Try to find a valid position
    let bestPos = null;
    const maxAttempts = 200; // Increased attempts slightly, though logic is better now
    const centerRect = getCenterRect();

    for (let i = 0; i < maxAttempts; i++) {
        const padding = 20; // Screen edge padding
        const maxLeft = window.innerWidth - cardW - padding;
        const maxTop = window.innerHeight - cardH - padding;

        // If card is too big for screen, give up
        if (maxLeft < padding || maxTop < padding) break;

        const tryLeft = random(padding, maxLeft);
        const tryTop = random(padding, maxTop);

        const tryRect = {
            left: tryLeft,
            top: tryTop,
            right: tryLeft + cardW,
            bottom: tryTop + cardH
        };

        let collision = false;

        // 1. Check center collision
        if (isOverlapping(tryRect, centerRect)) {
            collision = true;
        }

        // 2. Check overlap with other messages
        if (!collision) {
            for (const other of placedRects) {
                // Add breathing room between cards
                const margin = 20;
                const paddedOther = {
                    left: other.left - margin,
                    top: other.top - margin,
                    right: other.right + margin,
                    bottom: other.bottom + margin
                };
                if (isOverlapping(tryRect, paddedOther)) {
                    collision = true;
                    break;
                }
            }
        }

        if (!collision) {
            bestPos = tryRect;
            break;
        }
    }

    if (bestPos) {
        // Place it
        el.style.left = `${bestPos.left}px`;
        el.style.top = `${bestPos.top}px`;
        placedRects.push(bestPos);

        // Animation setup
        el.style.animationDelay = `${index * 0.2}s`;

        // Gentle bobbing
        const duration = random(4, 7);
        const moveY = random(5, 10);

        el.animate([
            { transform: 'translateY(0px)' },
            { transform: `translateY(-${moveY}px)` },
            { transform: 'translateY(0px)' }
        ], {
            duration: duration * 1000,
            iterations: Infinity,
            easing: 'ease-in-out',
            direction: 'alternate'
        });

    } else {
        // No space found
        console.warn("Could not find space for message:", msg.text);
        el.remove(); // Remove from DOM so it doesn't clutter/overlap at 0,0
    }
}

// Initialize
// Debounce re-runs or just run once carefully
let initialized = false;
function init() {
    if (initialized) return;
    initialized = true;

    messages.forEach((msg, i) => {
        createMessage(msg, i);
    });
}

// Wait for load to ensure window size is correct
if (document.readyState === 'complete') {
    init();
} else {
    window.addEventListener('load', init);
}

// Interactive fun: Add more messages on click
document.body.addEventListener('dblclick', (e) => {
    const compliments = ["Way to go!", "Superstar!", "Bravo!", "Fantastic!", "You did it!"];
    const randomMsg = {
        text: compliments[Math.floor(random(0, compliments.length))],
        author: "Friend"
    };

    // Add to specific list for modal
    messages.push(randomMsg);

    // Manual placement - we don't collision check manual clicks, user knows best
    const el = document.createElement('div');
    el.classList.add('message-card');
    el.innerHTML = `
        <p class="message-text">"${randomMsg.text}"</p>
        <span class="message-author">- ${randomMsg.author}</span>
    `;

    el.style.left = `${e.clientX}px`;
    el.style.top = `${e.clientY}px`;
    el.style.transform = 'translate(-50%, -50%)';
    el.style.animation = 'pop-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';

    container.appendChild(el);
});

// Modal Logic
const viewAllBtn = document.getElementById('view-all-btn');
const modalOverlay = document.getElementById('modal-overlay');
const closeModalBtn = document.getElementById('close-modal');
const messagesGrid = document.getElementById('messages-grid');

function openModal() {
    modalOverlay.classList.remove('hidden');
    renderMessagesGrid();
}

function closeModal() {
    modalOverlay.classList.add('hidden');
}

function renderMessagesGrid() {
    messagesGrid.innerHTML = '';
    messages.forEach(msg => {
        const item = document.createElement('div');
        item.classList.add('grid-item');
        item.innerHTML = `
            <p class="message-text">"${msg.text}"</p>
            <span class="message-author">- ${msg.author}</span>
        `;
        messagesGrid.appendChild(item);
    });
}

viewAllBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});
