/**
 * Valentine's Day Mini-Project
 * A cute interactive "Will you be my Valentine?" website
 */

// DOM Elements
const questionScreen = document.getElementById('questionScreen');
const celebrationScreen = document.getElementById('celebrationScreen');
const yesButton = document.getElementById('yesButton');
const noButton = document.getElementById('noButton');
const restartButton = document.getElementById('restartButton');
const confettiCanvas = document.getElementById('confettiCanvas');
const gif = document.getElementById('gif');
const celebrationGif = document.getElementById('celebrationGif');

// State variables
let noCount = 0;
const noMessages = [
    "No",
    "Are you sureeeeeeeee?",
    "Really sure? Really!!",
    "Think again .-.",
    "dis your last chance!",
    "Ill jump of the window...",
    ":C"
];

// Yes button scale tracking
let yesScale = 1;
const maxYesScale = 2.2;
const yesScaleIncrement = 0.08;

// No button scale tracking
let noScale = 1;
const minNoScale = 0.35;
const noScaleDecrement = 0.1;

// Confetti animation variables
let confettiActive = false;
let confettiParticles = [];
const confettiColors = ['#ff9aa2', '#ffd6e7', '#c7f0db', '#d8c3ff', '#fffac8'];

/**
 * Initialize the application
 */
function init() {
    // Set up event listeners
    yesButton.addEventListener('click', handleYesClick);
    noButton.addEventListener('click', handleNoClick);
    restartButton.addEventListener('click', handleRestartClick);
    
    // Add hover effect to YES button
    yesButton.addEventListener('mouseenter', addSparkleEffect);
    
    // Add slippery behavior to NO button after 3 clicks
    noButton.addEventListener('mouseenter', handleNoButtonHover);
    
    // Keyboard navigation support
    yesButton.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            handleYesClick();
        }
    });
    
    noButton.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            handleNoClick();
        }
    });
    
    restartButton.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            handleRestartClick();
        }
    });
    
    // Initialize confetti canvas
    initConfettiCanvas();
    
    // Preload celebration GIF
    preloadGif(celebrationGif.src);
    
    console.log("Valentine's app initialized!");
}

/**
 * Handle YES button click - transition to celebration screen
 */
function handleYesClick() {
    // Play a cute sound (optional - not implemented to keep it simple)
    
    // Switch to celebration screen
    questionScreen.classList.remove('active');
    celebrationScreen.classList.add('active');
    
    // Start confetti animation
    startConfetti();
    
    // Stop confetti after 2.5 seconds
    setTimeout(() => {
        stopConfetti();
    }, 2500);
}

/**
 * Handle NO button click - shrink NO button, grow YES button
 */
function handleNoClick() {
    // Increment click counter
    noCount++;
    
    // Update NO button text
    updateNoButtonText();
    
    // Scale down NO button (with minimum limit)
    noScale = Math.max(minNoScale, noScale - noScaleDecrement);
    noButton.style.transform = `scale(${noScale})`;
    
    // Scale up YES button (with maximum limit)
    yesScale = Math.min(maxYesScale, yesScale + yesScaleIncrement);
    yesButton.style.transform = `scale(${yesScale})`;
    
    // Add wiggle animation to NO button (respects reduced motion)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        noButton.classList.add('wiggle');
        setTimeout(() => {
            noButton.classList.remove('wiggle');
        }, 500);
    }
    
    // Make button slightly slippery after 3 clicks
    if (noCount >= 3) {
        // This is handled in the hover event
    }
}

/**
 * Handle NO button hover - make it slippery after 3 clicks
 */
function handleNoButtonHover() {
    if (noCount >= 3) {
        // Calculate random offset within boundaries
        const maxOffset = 40;
        const offsetX = Math.random() * maxOffset * 2 - maxOffset; // -40 to 40
        const offsetY = Math.random() * maxOffset * 2 - maxOffset; // -40 to 40
        
        // Apply offset with transition
        noButton.style.transform = `scale(${noScale}) translate(${offsetX}px, ${offsetY}px)`;
        
        // Reset position after hover ends
        noButton.addEventListener('mouseleave', () => {
            noButton.style.transform = `scale(${noScale})`;
        }, { once: true });
    }
}

/**
 * Update NO button text based on click count
 */
function updateNoButtonText() {
    const messageIndex = Math.min(noCount, noMessages.length - 1);
    noButton.textContent = noMessages[messageIndex];
    
    // Update aria-label for accessibility
    noButton.setAttribute('aria-label', noMessages[messageIndex]);
}

/**
 * Add sparkle effect to YES button on hover
 */
function addSparkleEffect() {
    // Create temporary sparkle elements
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (let i = 0; i < 5; i++) {
            createSparkle(yesButton);
        }
    }
}

/**
 * Create a sparkle element near the YES button
 */
function createSparkle(parent) {
    const sparkle = document.createElement('div');
    sparkle.innerHTML = '✨';
    sparkle.style.position = 'absolute';
    sparkle.style.fontSize = '1rem';
    sparkle.style.opacity = '0.8';
    sparkle.style.zIndex = '10';
    sparkle.style.pointerEvents = 'none';
    
    // Random position around the button
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    sparkle.style.left = `${x}%`;
    sparkle.style.top = `${y}%`;
    
    parent.appendChild(sparkle);
    
    // Animate and remove
    sparkle.animate([
        { opacity: 0, transform: 'scale(0.5)' },
        { opacity: 1, transform: 'scale(1.2)' },
        { opacity: 0, transform: 'scale(0.5)' }
    ], {
        duration: 800,
        easing: 'ease-out'
    });
    
    setTimeout(() => {
        sparkle.remove();
    }, 800);
}

/**
 * Handle restart button click - reset to question screen
 */
function handleRestartClick() {
    // Reset all state
    noCount = 0;
    yesScale = 1;
    noScale = 1;
    
    // Reset button styles
    yesButton.style.transform = 'scale(1)';
    noButton.style.transform = 'scale(1)';
    
    // Reset NO button text
    noButton.textContent = noMessages[0];
    noButton.setAttribute('aria-label', noMessages[0]);
    
    // Switch back to question screen
    celebrationScreen.classList.remove('active');
    questionScreen.classList.add('active');
}

/**
 * Initialize confetti canvas
 */
function initConfettiCanvas() {
    // Set canvas dimensions
    updateCanvasSize();
    
    // Handle window resize
    window.addEventListener('resize', updateCanvasSize);
}

/**
 * Update canvas size to match card
 */
function updateCanvasSize() {
    const card = document.querySelector('.card');
    if (card && confettiCanvas) {
        const rect = card.getBoundingClientRect();
        confettiCanvas.width = rect.width;
        confettiCanvas.height = rect.height;
    }
}

/**
 * Start confetti animation
 */
function startConfetti() {
    if (confettiActive) return;
    
    confettiActive = true;
    confettiParticles = [];
    
    // Create confetti particles
    const ctx = confettiCanvas.getContext('2d');
    const particleCount = 150;
    
    for (let i = 0; i < particleCount; i++) {
        confettiParticles.push({
            x: Math.random() * confettiCanvas.width,
            y: Math.random() * confettiCanvas.height - confettiCanvas.height,
            size: Math.random() * 10 + 5,
            color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
            speed: Math.random() * 3 + 2,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 10 - 5,
            shape: Math.random() > 0.5 ? 'circle' : 'rect'
        });
    }
    
    // Start animation loop
    animateConfetti();
}

/**
 * Animate confetti particles
 */
function animateConfetti() {
    if (!confettiActive) return;
    
    const ctx = confettiCanvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    // Update and draw particles
    confettiParticles.forEach((particle, index) => {
        // Update position
        particle.y += particle.speed;
        particle.x += Math.sin(particle.y * 0.01) * 0.5;
        particle.rotation += particle.rotationSpeed;
        
        // Remove particles that are off screen
        if (particle.y > confettiCanvas.height) {
            // Reset to top
            particle.y = -particle.size;
            particle.x = Math.random() * confettiCanvas.width;
        }
        
        // Draw particle
        ctx.save();
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation * Math.PI / 180);
        ctx.fillStyle = particle.color;
        
        if (particle.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
        }
        
        ctx.restore();
    });
    
    // Continue animation
    requestAnimationFrame(animateConfetti);
}

/**
 * Stop confetti animation
 */
function stopConfetti() {
    confettiActive = false;
    
    // Clear canvas after a short delay
    setTimeout(() => {
        const ctx = confettiCanvas.getContext('2d');
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }, 500);
}

/**
 * Preload a GIF to avoid loading delays
 */
function preloadGif(url) {
    const img = new Image();
    img.src = url;
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);