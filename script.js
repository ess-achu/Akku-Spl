const messages = [
    { text: "Congratulations! You did it!", author: "Sarah" },
    { text: "So proud of your hard work!", author: "Mike" },
    { text: "The world is yours now!", author: "Mom & Dad" },
    { text: "Can't wait to see what you do next.", author: "Jessica" },
    { text: "Cheers to new beginnings!", author: "Alex" },
    { text: "You're AMAZING! Happy Graduation!", author: "Sam" },
    { text: "All those late nights paid off.", author: "Chris" },
    { text: "Welcome to the real world!", author: "Taylor" },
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

// Get center "forbidden" zone (approximate central text area)
function getCenterRect() {
    // Make the forbidden center zone fairly large to ensure readability
    const width = Math.min(650, window.innerWidth * 0.85);
    const height = Math.min(450, window.innerHeight * 0.7);
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;

    return {
        left: left,
        top: top,
        right: left + width,
        bottom: top + height
    };
}

function createMessage(msg, index) {
    // Dimensions estimation (max-width + padding + border + safety margin)
    // Card max-width is 280px in CSS. Height varies but usually < 150px.
    const cardW = 300;
    const cardH = 160;

    // Try to find a valid position
    let bestPos = null;
    const maxAttempts = 500; // Try harder to find a spot
    const centerRect = getCenterRect();

    for (let i = 0; i < maxAttempts; i++) {
        // Random position strictly within viewport minus card size
        const padding = 10;
        const maxLeft = window.innerWidth - cardW - padding;
        const maxTop = window.innerHeight - cardH - padding;

        if (maxLeft < 0 || maxTop < 0) break; // Screen too small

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
            for (const rect of placedRects) {
                // Add breathing room (margin) between cards
                const margin = 20;
                const paddedRect = {
                    left: rect.left - margin,
                    top: rect.top - margin,
                    right: rect.right + margin,
                    bottom: rect.bottom + margin
                };
                if (isOverlapping(tryRect, paddedRect)) {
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

    // If we couldn't find a spot, SKIP this message so it doesn't overlap others
    if (!bestPos) {
        console.warn("Could not find space for message:", msg.text);
        return;
    }

    // Only push if we actually placed it
    placedRects.push(bestPos);

    // Create and append element
    const el = document.createElement('div');
    el.classList.add('message-card');
    el.innerHTML = `
        <p class="message-text">"${msg.text}"</p>
        <span class="message-author">- ${msg.author}</span>
    `;

    el.style.left = `${bestPos.left}px`;
    el.style.top = `${bestPos.top}px`;

    // Animation
    el.style.animationDelay = `${index * 0.2}s`;

    // Gentle bobbing
    const duration = random(4, 7);
    const moveY = random(5, 10); // Reduced movement to stay within safe zones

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

    container.appendChild(el);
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
