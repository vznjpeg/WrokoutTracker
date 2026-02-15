class BodyBuilder3000 {
    constructor() {
        this.workouts = this.loadFromStorage();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        document.getElementById('workoutForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addWorkout();
        });

        document.getElementById('clearAllBtn').addEventListener('click', () => {
            if (confirm('Are you SURE you want to delete all your Beast Sessions? 💪')) {
                this.clearAll();
            }
        });
    }

    addWorkout() {
        const exerciseName = document.getElementById('exerciseName').value.trim();
        const sets = parseInt(document.getElementById('sets').value);
        const reps = parseInt(document.getElementById('reps').value);
        const weight = document.getElementById('weight').value;

        if (!exerciseName) {
            alert('Enter an exercise name, legend!');
            return;
        }

        const workout = {
            id: Date.now(),
            name: exerciseName,
            sets,
            reps,
            weight: weight ? parseFloat(weight) : null,
            date: new Date().toLocaleDateString(),
            timestamp: Date.now(),
        };

        this.workouts.unshift(workout);
        this.saveToStorage();
        this.resetForm();
        this.render();
        this.showNotification('🎉 Beast session added! Keep crushing it!');
    }

    deleteWorkout(id) {
        if (confirm('Delete this workout? 💪')) {
            this.workouts = this.workouts.filter(w => w.id !== id);
            this.saveToStorage();
            this.render();
            this.showNotification('Workout removed! Keep pushing!');
        }
    }

    editWorkout(id) {
        const workout = this.workouts.find(w => w.id === id);
        if (workout) {
            document.getElementById('exerciseName').value = workout.name;
            document.getElementById('sets').value = workout.sets;
            document.getElementById('reps').value = workout.reps;
            document.getElementById('weight').value = workout.weight || '';

            this.deleteWorkout(id);

            document.getElementById('exerciseName').focus();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    clearAll() {
        this.workouts = [];
        this.saveToStorage();
        this.render();
        this.showNotification('All workouts cleared! Start fresh, champion!');
    }

    calculateStats() {
        return {
            total: this.workouts.length,
            totalSets: this.workouts.reduce((sum, w) => sum + w.sets, 0),
            totalReps: this.workouts.reduce((sum, w) => sum + (w.sets * w.reps), 0),
        };
    }

    getExerciseProgress() {
        const progress = {};

        this.workouts.forEach(workout => {
            if (!progress[workout.name]) {
                progress[workout.name] = {
                    count: 0,
                    totalReps: 0,
                    maxWeight: 0,
                };
            }
            progress[workout.name].count++;
            progress[workout.name].totalReps += workout.sets * workout.reps;
            if (workout.weight) {
                progress[workout.name].maxWeight = Math.max(
                    progress[workout.name].maxWeight,
                    workout.weight
                );
            }
        });

        return progress;
    }

    render() {
        this.renderStats();
        this.renderWorkouts();
        this.renderProgress();
    }

    renderStats() {
        const stats = this.calculateStats();
        document.getElementById('totalExercises').textContent = stats.total;
        document.getElementById('totalSets').textContent = stats.totalSets;
        document.getElementById('totalReps').textContent = stats.totalReps;
    }

    renderWorkouts() {
        const listContainer = document.getElementById('workoutsList');

        if (this.workouts.length === 0) {
            listContainer.innerHTML = '<div class="empty-state"><p>No workouts yet! Start crushing it! 💪</p></div>';
            return;
        }

        listContainer.innerHTML = this.workouts
            .map(workout => this.createWorkoutElement(workout))
            .join('');

        // Add event listeners to delete/edit buttons
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                this.deleteWorkout(id);
            });
        });

        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                this.editWorkout(id);
            });
        });
    }

    createWorkoutElement(workout) {
        return `
            <div class="workout-item">
                <div class="workout-info">
                    <div class="workout-name">${this.escapeHtml(workout.name)}</div>
                    <div class="workout-details">
                        <div class="detail-item">
                            <span class="detail-label">SETS:</span>
                            <span>${workout.sets}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">REPS:</span>
                            <span>${workout.reps}</span>
                        </div>
                        ${workout.weight ? `
                            <div class="detail-item">
                                <span class="detail-label">WEIGHT:</span>
                                <span>${workout.weight} lbs</span>
                            </div>
                        ` : ''}
                        <div class="detail-item">
                            <span class="detail-label">DATE:</span>
                            <span>${workout.date}</span>
                        </div>
                    </div>
                </div>
                <div class="workout-actions">
                    <button class="btn btn-secondary btn-icon btn-edit" data-id="${workout.id}">✏️ EDIT</button>
                    <button class="btn btn-danger btn-icon btn-delete" data-id="${workout.id}">🗑️ DELETE</button>
                </div>
            </div>
        `;
    }

    renderProgress() {
        const progressContainer = document.getElementById('progressChart');
        const progress = this.getExerciseProgress();
        const exercises = Object.keys(progress);

        if (exercises.length === 0) {
            progressContainer.innerHTML = '<p>Add exercises to see your progress!</p>';
            return;
        }

        const maxReps = Math.max(...exercises.map(ex => progress[ex].totalReps));

        progressContainer.innerHTML = exercises
            .map(exerciseName => {
                const data = progress[exerciseName];
                const percentage = (data.totalReps / maxReps) * 100;

                return `
                    <div class="progress-item">
                        <div class="progress-exercise">${this.escapeHtml(exerciseName)}</div>
                        <div class="progress-bar-container">
                            <div class="progress-bar" style="width: ${percentage}%"></div>
                        </div>
                        <div class="progress-value">
                            ${data.totalReps} reps
                        </div>
                    </div>
                `;
            })
            .join('');
    }

    resetForm() {
        document.getElementById('workoutForm').reset();
        document.getElementById('sets').value = 3;
        document.getElementById('reps').value = 10;
        document.getElementById('exerciseName').focus();
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #FF006E, #00F5FF);
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            font-weight: 600;
            z-index: 1000;
            animation: slideInRight 0.3s ease, slideOutRight 0.3s ease 2.7s forwards;
            box-shadow: 0 0 20px rgba(255, 0, 110, 0.5);
        `;

        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(notification);

        setTimeout(() => notification.remove(), 3000);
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
        localStorage.setItem('bodybuilder3000_workouts', JSON.stringify(this.workouts));
    }

    loadFromStorage() {
        const data = localStorage.getItem('bodybuilder3000_workouts');
        return data ? JSON.parse(data) : [];
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new BodyBuilder3000();
});
