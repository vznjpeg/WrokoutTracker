class NotesSwipeApp {
    constructor() {
        this.notes = [];
        this.currentIndex = 0;
        this.keptNotes = [];
        this.deletedNotes = [];
        this.descriptions = {};
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        const cardsStack = document.getElementById('cardsStack');

        // Touch events for swipe
        cardsStack.addEventListener('touchstart', (e) => this.handleTouchStart(e), false);
        cardsStack.addEventListener('touchmove', (e) => this.handleTouchMove(e), false);
        cardsStack.addEventListener('touchend', (e) => this.handleTouchEnd(e), false);

        // Mouse events for desktop
        cardsStack.addEventListener('mousedown', (e) => this.handleTouchStart(e), false);
        cardsStack.addEventListener('mousemove', (e) => this.handleTouchMove(e), false);
        cardsStack.addEventListener('mouseup', (e) => this.handleTouchEnd(e), false);
    }

    handleTouchStart(e) {
        const card = document.querySelector('.note-card.active');
        if (!card) return;

        this.touchStartX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        this.touchStartY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        card.style.cursor = 'grabbing';
    }

    handleTouchMove(e) {
        const card = document.querySelector('.note-card.active');
        if (!card) return;

        const currentX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const currentY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        const diffX = currentX - this.touchStartX;
        const diffY = currentY - this.touchStartY;

        if (Math.abs(diffX) > Math.abs(diffY)) {
            e.preventDefault();

            const rotation = (diffX / window.innerWidth) * 25;
            const opacity = 1 - Math.abs(diffX) / (window.innerWidth * 0.5);

            card.style.transform = `translateX(${diffX}px) rotate(${rotation}deg)`;
            card.style.opacity = Math.max(opacity, 0.5);

            // Show feedback
            if (diffX > 100) {
                card.classList.add('swiped-right');
                card.classList.remove('swiped-left');
            } else if (diffX < -100) {
                card.classList.add('swiped-left');
                card.classList.remove('swiped-right');
            } else {
                card.classList.remove('swiped-left', 'swiped-right');
            }
        }
    }

    handleTouchEnd(e) {
        const card = document.querySelector('.note-card.active');
        if (!card) return;

        const currentX = e.type.includes('touch') ? e.changedTouches[0].clientX : e.clientX;
        const diffX = currentX - this.touchStartX;
        const threshold = window.innerWidth * 0.25;

        card.style.cursor = 'grab';

        if (Math.abs(diffX) > threshold) {
            if (diffX > 0) {
                this.keepCard();
            } else {
                this.deleteCard();
            }
        } else {
            // Reset card
            card.style.transform = 'translateX(0) rotate(0deg)';
            card.style.opacity = '1';
            card.classList.remove('swiped-left', 'swiped-right');
        }
    }

    async generateDescription(noteText) {
        // Check if we already have a description for this note
        const noteHash = this.hashString(noteText);
        if (this.descriptions[noteHash]) {
            return this.descriptions[noteHash];
        }

        // Generate a simple AI-like description
        // In production, this would call your API
        const description = this.generateSimpleDescription(noteText);
        this.descriptions[noteHash] = description;
        this.saveDescriptionsToStorage();
        return description;
    }

    generateSimpleDescription(text) {
        // Simple description generator that extracts key points
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        const cleanSentences = sentences
            .map(s => s.trim())
            .filter(s => s.length > 0)
            .slice(0, 2); // First 2 sentences max

        if (cleanSentences.length === 0) {
            return "Note with no content.";
        }

        // Create a summary
        if (text.length < 100) {
            return cleanSentences[0];
        }

        const keyWords = this.extractKeywords(text);
        const summary = `${cleanSentences[0]} (Key topics: ${keyWords.join(', ')})`;

        return summary.substring(0, 150) + (summary.length > 150 ? '...' : '');
    }

    extractKeywords(text) {
        const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'is', 'was', 'are']);
        const words = text.toLowerCase()
            .match(/\b\w+\b/g)
            .filter(w => !commonWords.has(w) && w.length > 3)
            .slice(0, 3);

        return [...new Set(words)]; // Remove duplicates
    }

    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    async keepCard() {
        if (this.currentIndex >= this.notes.length) return;

        const note = this.notes[this.currentIndex];
        this.keptNotes.push(note);
        this.animateCardExit('right');

        setTimeout(() => {
            this.currentIndex++;
            this.render();
        }, 300);
    }

    async deleteCard() {
        if (this.currentIndex >= this.notes.length) return;

        const note = this.notes[this.currentIndex];
        this.deletedNotes.push(note);
        this.animateCardExit('left');

        setTimeout(() => {
            this.currentIndex++;
            this.render();
        }, 300);
    }

    animateCardExit(direction) {
        const card = document.querySelector('.note-card.active');
        if (!card) return;

        const exitDistance = window.innerWidth * 1.5;
        const exitX = direction === 'right' ? exitDistance : -exitDistance;
        const rotation = direction === 'right' ? 30 : -30;

        card.style.transition = 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
        card.style.transform = `translateX(${exitX}px) rotate(${rotation}deg)`;
        card.style.opacity = '0';
    }

    resetReview() {
        this.currentIndex = 0;
        this.keptNotes = [];
        this.deletedNotes = [];
        this.render();
    }

    importDemo() {
        this.notes = [
            { id: 1, title: 'Meeting Notes', content: 'Discussed Q1 planning. Need to finalize budget by Friday. Team agreed on new timeline.' },
            { id: 2, title: 'Ideas', content: 'New feature idea: dark mode. Could improve user experience for night users.' },
            { id: 3, title: 'Shopping List', content: 'Milk, eggs, bread, coffee beans, chicken breast, vegetables for dinner prep.' },
            { id: 4, title: 'Project Update', content: 'Backend API optimization completed. Performance improved by 40%. Database indexing helped significantly.' },
            { id: 5, title: 'Book Notes', content: 'Chapter 5: The importance of consistency in learning. Practice daily for best results.' },
            { id: 6, title: 'Travel Plans', content: 'Booked flights to Paris for next month. Hotel near Eiffel Tower pending confirmation.' },
            { id: 7, title: 'Code Snippet', content: 'function debounce(fn, delay) { let timeoutId; return function(...args) { clearTimeout(timeoutId); timeoutId = setTimeout(() => fn(...args), delay); }; }' },
            { id: 8, title: 'Reminder', content: 'Call dentist tomorrow morning. Annual checkup appointment needed.' }
        ];
        this.currentIndex = 0;
        this.keptNotes = [];
        this.deletedNotes = [];
        this.saveToStorage();
        this.render();
        this.showNotification('Demo notes loaded!');
    }

    handleFileImport(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target.result;
                let importedNotes = [];

                if (file.name.endsWith('.json')) {
                    importedNotes = JSON.parse(content);
                    if (!Array.isArray(importedNotes)) {
                        importedNotes = [importedNotes];
                    }
                } else {
                    // Parse as plain text - split by double newlines
                    const notes = content.split(/\n\n+/);
                    importedNotes = notes
                        .filter(n => n.trim())
                        .map((text, i) => ({
                            id: Date.now() + i,
                            title: text.split('\n')[0] || 'Note',
                            content: text.trim()
                        }));
                }

                this.notes = importedNotes.map((note, i) => ({
                    id: note.id || Date.now() + i,
                    title: note.title || `Note ${i + 1}`,
                    content: note.content || note.text || (typeof note === 'string' ? note : '')
                }));

                this.currentIndex = 0;
                this.keptNotes = [];
                this.deletedNotes = [];
                this.saveToStorage();
                this.render();
                this.showNotification(`Imported ${this.notes.length} notes!`);
            } catch (error) {
                this.showNotification('Error importing file: ' + error.message, 'error');
            }
        };
        reader.readAsText(file);

        // Reset file input
        event.target.value = '';
    }

    async render() {
        const cardsStack = document.getElementById('cardsStack');
        const emptyState = document.getElementById('emptyState');

        if (this.currentIndex >= this.notes.length) {
            cardsStack.innerHTML = '';
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
            const note = this.notes[this.currentIndex];
            const description = await this.generateDescription(note.content);

            cardsStack.innerHTML = `
                <div class="note-card active">
                    <div class="card-header">
                        <h2 class="card-title">${this.escapeHtml(note.title)}</h2>
                        <span class="card-counter">${this.currentIndex + 1} / ${this.notes.length}</span>
                    </div>
                    <div class="card-content">
                        <p class="note-preview">${this.escapeHtml(note.content)}</p>
                    </div>
                    <div class="card-footer">
                        <div class="ai-description">
                            <span class="ai-badge">AI Summary</span>
                            <p>${this.escapeHtml(description)}</p>
                        </div>
                    </div>
                    <div class="swipe-indicators">
                        <div class="indicator-left">👎 Delete</div>
                        <div class="indicator-right">👍 Keep</div>
                    </div>
                </div>
            `;
        }

        this.updateStats();
    }

    updateStats() {
        document.getElementById('keptCount').textContent = this.keptNotes.length;
        document.getElementById('deletedCount').textContent = this.deletedNotes.length;
        document.getElementById('totalReviewed').textContent = this.keptNotes.length + this.deletedNotes.length;

        const total = this.keptNotes.length + this.deletedNotes.length;
        const percentage = total === 0 ? 0 : Math.round((this.keptNotes.length / total) * 100);
        document.getElementById('keepPercentage').textContent = percentage + '%';
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 2500);
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    saveToStorage() {
        const data = {
            notes: this.notes,
            keptNotes: this.keptNotes,
            deletedNotes: this.deletedNotes,
            currentIndex: this.currentIndex
        };
        localStorage.setItem('notesSwipeApp', JSON.stringify(data));
    }

    saveDescriptionsToStorage() {
        localStorage.setItem('notesSwipeDescriptions', JSON.stringify(this.descriptions));
    }

    loadFromStorage() {
        const data = localStorage.getItem('notesSwipeApp');
        const descriptions = localStorage.getItem('notesSwipeDescriptions');

        if (data) {
            const parsed = JSON.parse(data);
            this.notes = parsed.notes || [];
            this.keptNotes = parsed.keptNotes || [];
            this.deletedNotes = parsed.deletedNotes || [];
            this.currentIndex = parsed.currentIndex || 0;
        }

        if (descriptions) {
            this.descriptions = JSON.parse(descriptions);
        }
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new NotesSwipeApp();
});
