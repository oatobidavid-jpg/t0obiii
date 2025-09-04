class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.seconds = 0;
        this.timer = null;
        this.gameStarted = false;
        
        // Card symbols - using emojis for visual appeal
        this.symbols = ['🎮', '🎲', '🎯', '🎪', '🎨', '🎭', '🎪', '🎯'];
        this.cardPairs = [...this.symbols, ...this.symbols];
        
        this.initializeGame();
        this.bindEvents();
    }
    
    initializeGame() {
        this.shuffleCards();
        this.createGameBoard();
        this.updateDisplay();
    }
    
    shuffleCards() {
        // Fisher-Yates shuffle algorithm
        for (let i = this.cardPairs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cardPairs[i], this.cardPairs[j]] = [this.cardPairs[j], this.cardPairs[i]];
        }
    }
    
    createGameBoard() {
        const gameGrid = document.getElementById('game-grid');
        gameGrid.innerHTML = '';
        
        this.cardPairs.forEach((symbol, index) => {
            const card = this.createCard(symbol, index);
            gameGrid.appendChild(card);
        });
    }
    
    createCard(symbol, index) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = index;
        card.dataset.symbol = symbol;
        
        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front"></div>
                <div class="card-back">${symbol}</div>
            </div>
        `;
        
        card.addEventListener('click', (e) => this.handleCardClick(e));
        
        return card;
    }
    
    handleCardClick(event) {
        const card = event.currentTarget;
        
        // Prevent clicking on already flipped or matched cards
        if (card.classList.contains('flipped') || card.classList.contains('matched')) {
            return;
        }
        
        // Start timer on first click
        if (!this.gameStarted) {
            this.startTimer();
            this.gameStarted = true;
        }
        
        // Prevent clicking more than 2 cards at once
        if (this.flippedCards.length >= 2) {
            return;
        }
        
        // Flip the card
        this.flipCard(card);
        
        // Check for match when 2 cards are flipped
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateDisplay();
            setTimeout(() => this.checkMatch(), 1000);
        }
    }
    
    flipCard(card) {
        card.classList.add('flipped');
        this.flippedCards.push(card);
    }
    
    checkMatch() {
        const [card1, card2] = this.flippedCards;
        
        if (card1.dataset.symbol === card2.dataset.symbol) {
            // Cards match
            this.handleMatch(card1, card2);
        } else {
            // Cards don't match
            this.handleMismatch(card1, card2);
        }
        
        // Clear flipped cards array
        this.flippedCards = [];
        
        // Check if game is complete
        if (this.matchedPairs === this.symbols.length) {
            this.endGame();
        }
    }
    
    handleMatch(card1, card2) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        this.matchedPairs++;
        this.updateDisplay();
        
        // Add a nice visual effect for matched cards
        setTimeout(() => {
            card1.style.transform = 'scale(1.05)';
            card2.style.transform = 'scale(1.05)';
            setTimeout(() => {
                card1.style.transform = 'scale(1)';
                card2.style.transform = 'scale(1)';
            }, 200);
        }, 100);
    }
    
    handleMismatch(card1, card2) {
        // Add shake animation for mismatched cards
        card1.style.animation = 'shake 0.5s';
        card2.style.animation = 'shake 0.5s';
        
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            card1.style.animation = '';
            card2.style.animation = '';
        }, 500);
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            this.seconds++;
            this.updateTimer();
        }, 1000);
    }
    
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    
    updateTimer() {
        const minutes = Math.floor(this.seconds / 60);
        const seconds = this.seconds % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('timer').textContent = timeString;
    }
    
    updateDisplay() {
        document.getElementById('moves').textContent = this.moves;
        document.getElementById('matches').textContent = `${this.matchedPairs}/${this.symbols.length}`;
    }
    
    endGame() {
        this.stopTimer();
        
        // Show completion modal with final stats
        const finalTime = document.getElementById('timer').textContent;
        document.getElementById('final-time').textContent = finalTime;
        document.getElementById('final-moves').textContent = this.moves;
        
        // Show modal after a short delay for better UX
        setTimeout(() => {
            document.getElementById('game-over-modal').classList.remove('hidden');
        }, 500);
        
        // Add confetti effect (optional enhancement)
        this.addConfettiEffect();
    }
    
    addConfettiEffect() {
        // Simple confetti effect using CSS animations
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dda0dd'];
        
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.cssText = `
                    position: fixed;
                    top: -10px;
                    left: ${Math.random() * 100}%;
                    width: 10px;
                    height: 10px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    z-index: 1001;
                    animation: fall 3s linear forwards;
                    transform: rotate(${Math.random() * 360}deg);
                `;
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    confetti.remove();
                }, 3000);
            }, i * 50);
        }
    }
    
    resetGame() {
        // Reset all game state
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.seconds = 0;
        this.gameStarted = false;
        this.stopTimer();
        
        // Hide modal
        document.getElementById('game-over-modal').classList.add('hidden');
        
        // Reinitialize the game
        this.initializeGame();
    }
    
    bindEvents() {
        // Restart button
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Play again button in modal
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Close modal when clicking outside
        document.getElementById('game-over-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                document.getElementById('game-over-modal').classList.add('hidden');
            }
        });
        
        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.getElementById('game-over-modal').classList.add('hidden');
            }
            if (e.key === 'r' || e.key === 'R') {
                this.resetGame();
            }
        });
    }
}

// Add CSS animation for shake effect
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
    
    @keyframes fall {
        0% { transform: translateY(-100vh) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});

// Add some additional game features
class GameEnhancements {
    static addSoundEffects() {
        // You can add sound effects here
        const playSound = (type) => {
            // Create audio context for sound effects
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            const frequencies = {
                flip: 800,
                match: 1000,
                mismatch: 400,
                win: 1200
            };
            
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(frequencies[type], audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.5);
        };
        
        return playSound;
    }
    
    static addDifficultyLevels() {
        // Future enhancement: different grid sizes
        const difficulties = {
            easy: { grid: 4, pairs: 8 },
            medium: { grid: 6, pairs: 18 },
            hard: { grid: 8, pairs: 32 }
        };
        
        return difficulties;
    }
}

// Optional: Initialize sound effects
// const playSound = GameEnhancements.addSoundEffects();
