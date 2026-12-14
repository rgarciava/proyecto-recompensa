import type { Task } from '../services/task';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggle: (task: Task) => void;
}

function isOverdue(task: Task): boolean {
  return Boolean(task.due_date && !task.completed && new Date(task.due_date).getTime() < Date.now());
}

export default function TaskList({ tasks, onEdit, onDelete, onToggle }: TaskListProps) {
  if (tasks.length === 0) {
    return <p role="status">No hay tareas que mostrar.</p>;
  }

  return (
    <section aria-labelledby="task-list-title">
      <h2 id="task-list-title">Mis tareas</h2>
      <ul className="task-list">
        {tasks.map((task) => (
          <li className="task-card" key={task.id}>
            <div>
              <h3>{task.title}</h3>
              {task.description && <p>{task.description}</p>}
              <p className="task-meta">
                <span>{task.category}</span>
                <span>Prioridad: {{ Low: 'Baja', Medium: 'Media', High: 'Alta' }[task.priority]}</span>
                {task.due_date && <span>Vence: {new Date(task.due_date).toLocaleDateString()}</span>}
                {isOverdue(task) && <strong className="overdue-badge">Atrasada</strong>}
                {task.completed && <strong>Completada</strong>}
              </p>
            </div>
            <div className="task-actions">
              <button type="button" onClick={() => onToggle(task)}
                aria-label={`${task.completed ? 'Reabrir' : 'Completar'} ${task.title}`}>
                {task.completed ? 'Reabrir' : 'Completar'}
              </button>
              <button type="button" className="button-secondary" onClick={() => onEdit(task)} aria-label={`Editar ${task.title}`}>
                Editar
              </button>
              <button type="button" className="button-danger" onClick={() => onDelete(task)} aria-label={`Eliminar ${task.title}`}>
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
