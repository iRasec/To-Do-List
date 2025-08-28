// Gerenciador de tarefas
class TodoManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.taskIdCounter = parseInt(localStorage.getItem('taskIdCounter')) || 1;
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTasks();
    }

    bindEvents() {
        // Botão Nova Tarefa
        const newTaskBtn = document.querySelector('.botao');
        newTaskBtn.addEventListener('click', () => this.showTaskForm());

        // Formulário de nova tarefa
        const saveBtn = document.querySelector('.btn-save');
        const cancelBtn = document.querySelector('.btn-cancel');
        const taskInput = document.querySelector('.task-input');

        saveBtn.addEventListener('click', () => this.saveTask());
        cancelBtn.addEventListener('click', () => this.hideTaskForm());
        
        // Enter para salvar tarefa
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveTask();
            }
        });

        // Escape para cancelar
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideTaskForm();
            }
        });
    }

    showTaskForm() {
        const form = document.querySelector('.task-form');
        const input = document.querySelector('.task-input');
        
        form.classList.add('show');
        input.focus();
        input.value = '';
    }

    hideTaskForm() {
        const form = document.querySelector('.task-form');
        form.classList.remove('show');
    }

    saveTask() {
        const input = document.querySelector('.task-input');
        const taskText = input.value.trim();

        if (taskText === '') {
            alert('Por favor, digite uma tarefa!');
            return;
        }

        const newTask = {
            id: this.taskIdCounter++,
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(newTask); // Adiciona no início da lista
        this.saveToStorage();
        this.renderTasks();
        this.hideTaskForm();

        // Feedback visual
        this.showNotification('Tarefa adicionada com sucesso!', 'success');
    }

    deleteTask(taskId) {
        if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveToStorage();
            this.renderTasks();
            this.showNotification('Tarefa excluída!', 'info');
        }
    }

    toggleComplete(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveToStorage();
            this.renderTasks();
            
            const message = task.completed ? 'Tarefa concluída!' : 'Tarefa reaberta!';
            this.showNotification(message, 'success');
        }
    }

    renderTasks() {
        const tasksList = document.querySelector('.tasks-list');
        
        if (this.tasks.length === 0) {
            tasksList.innerHTML = `
                <div class="empty-state">
                    <p>Nenhuma tarefa ainda.</p>
                    <p>Clique em "Nova Tarefa" para começar!</p>
                </div>
            `;
            return;
        }

        tasksList.innerHTML = this.tasks.map(task => `
            <div class="task-item" data-task-id="${task.id}">
                <span class="task-text ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="btn-complete" onclick="todoManager.toggleComplete(${task.id})">
                        ${task.completed ? 'Reabrir' : 'Concluir'}
                    </button>
                    <button class="btn-delete" onclick="todoManager.deleteTask(${task.id})">
                        Excluir
                    </button>
                </div>
            </div>
        `).join('');
    }

    saveToStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        localStorage.setItem('taskIdCounter', this.taskIdCounter.toString());
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'info') {
        // Cria elemento de notificação
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Estilos da notificação
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 24px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            opacity: '0',
            transform: 'translateY(-20px)',
            transition: 'all 0.3s ease'
        });

        // Cores baseadas no tipo
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            info: '#3498db'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        // Adiciona ao DOM
        document.body.appendChild(notification);

        // Animação de entrada
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        }, 100);

        // Remove após 3 segundos
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Método para exportar tarefas
    exportTasks() {
        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `tarefas_${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }

    // Método para obter estatísticas
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        return { total, completed, pending };
    }
}

// Inicializa o gerenciador quando o DOM estiver carregado
let todoManager;
document.addEventListener('DOMContentLoaded', () => {
    todoManager = new TodoManager();
    
    // Adiciona informações de estatísticas no console para debug
    console.log('Todo List inicializado!');
    console.log('Estatísticas:', todoManager.getStats());
});
