export type Priority = "low" | "medium" | "high";

export type Task = {
  id: number;
  title: string;
  completed: boolean;
  priority: Priority;
};

type TaskItemProps = {
  task: Task;
  editing: boolean;
  editTitle: string;
  editPriority: Priority;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onEditTitleChange: (title: string) => void;
  onEditPriorityChange: (priority: Priority) => void;
  onSave: () => void;
  onCancel: () => void;
};

const priorityLabels: Record<Priority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export default function TaskItem({
  task,
  editing,
  editTitle,
  editPriority,
  onToggle,
  onEdit,
  onDelete,
  onEditTitleChange,
  onEditPriorityChange,
  onSave,
  onCancel,
}: TaskItemProps) {
  return (
    <article className={`task-item${task.completed ? " is-completed" : ""}`}>
      <button
        className={`check-button${task.completed ? " checked" : ""}`}
        type="button"
        aria-label={task.completed ? `Reabrir ${task.title}` : `Concluir ${task.title}`}
        onClick={onToggle}
      >
        {task.completed && <span aria-hidden="true">✓</span>}
      </button>
      <div className="task-content">
        {editing ? (
          <div className="edit-form">
            <input
              aria-label="Editar título da tarefa"
              value={editTitle}
              onChange={(event) => onEditTitleChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onSave();
                if (event.key === "Escape") onCancel();
              }}
              maxLength={120}
              aria-invalid={!editTitle.trim()}
              autoFocus
            />
            <select
              aria-label="Editar prioridade"
              value={editPriority}
              onChange={(event) => onEditPriorityChange(event.target.value as Priority)}
            >
              {Object.entries(priorityLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        ) : (
          <>
            <strong className="task-title">{task.title}</strong>
            <div className="task-meta">
              <span className={`priority-badge priority-${task.priority}`}>
                <span aria-hidden="true">●</span> {priorityLabels[task.priority]}
              </span>
              <span className={`status-label${task.completed ? " done" : ""}`}>
                {task.completed ? "Concluída" : "Pendente"}
              </span>
            </div>
          </>
        )}
      </div>
      <div className="task-actions">
        {editing ? (
          <>
            <button className="icon-button save-button" type="button" aria-label="Salvar edição" disabled={!editTitle.trim()} onClick={onSave}>✓</button>
            <button className="icon-button" type="button" aria-label="Cancelar edição" onClick={onCancel}>×</button>
          </>
        ) : (
          <>
            <button className="icon-button" type="button" aria-label={`Editar ${task.title}`} onClick={onEdit}>✎</button>
            <button className="icon-button delete-button" type="button" aria-label={`Excluir ${task.title}`} onClick={onDelete}>⌫</button>
          </>
        )}
      </div>
    </article>
  );
}
