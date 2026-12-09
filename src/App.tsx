import { useEffect, useMemo, useState, type FormEvent } from "react";
import TaskItem, { type Priority, type Task } from "./TaskItem";
import "./App.css";

type Filter = "all" | "pending" | "completed";

const STORAGE_KEY = "taskmanager.tasks";
const initialTasks: Task[] = [
  { id: 1, title: "Desenvolver tela de login", completed: false, priority: "high" },
  { id: 2, title: "Criar API de usuários", completed: true, priority: "medium" },
  { id: 3, title: "Corrigir formulário de cadastro", completed: false, priority: "low" },
];

function isTask(value: unknown): value is Task {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number" &&
    "title" in value &&
    typeof value.title === "string" &&
    "completed" in value &&
    typeof value.completed === "boolean" &&
    "priority" in value &&
    (value.priority === "low" || value.priority === "medium" || value.priority === "high")
  );
}

function isTaskList(value: unknown): value is Task[] {
  return Array.isArray(value) && value.every(isTask);
}

function loadTasks(): Task[] {
  try {
    const storedTasks = localStorage.getItem(STORAGE_KEY);
    if (storedTasks === null) return initialTasks;

    const parsed: unknown = JSON.parse(storedTasks);
    if (isTaskList(parsed)) return parsed;
    throw new Error("Os dados salvos não estão em um formato válido.");
  } catch (error) {
    console.error("Não foi possível carregar as tarefas salvas.", error);
    return initialTasks;
  }
}

const priorityLabels: Record<Priority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

function SummaryCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <article className={`summary-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [titleError, setTitleError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState<Priority>("medium");
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Não foi possível salvar as tarefas.", error);
    }
  }, [tasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const visibleTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
    return tasks.filter((task) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "pending" && !task.completed) ||
        (filter === "completed" && task.completed);
      return matchesFilter && task.title.toLocaleLowerCase("pt-BR").includes(normalizedSearch);
    });
  }, [filter, search, tasks]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setTitleError("Digite um título para a tarefa.");
      return;
    }
    setTitleError("");
    setTasks((current) => [
      ...current,
      { id: Date.now(), title: cleanTitle, completed: false, priority },
    ]);
    setTitle("");
    setPriority("medium");
  }

  function toggleTask(id: number) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)),
    );
  }

  function removeTask(id: number, taskTitle: string) {
    if (window.confirm(`Tem certeza que deseja excluir "${taskTitle}"?`)) {
      setTasks((current) => current.filter((task) => task.id !== id));
      if (editingId === id) setEditingId(null);
    }
  }

  function startEditing(task: Task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditPriority(task.priority);
  }

  function saveEdit(id: number) {
    const cleanTitle = editTitle.trim();
    if (!cleanTitle) return;
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, title: cleanTitle, priority: editPriority } : task,
      ),
    );
    setEditingId(null);
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">✓</div>
        <div>
          <p className="eyebrow">ORGANIZE SEU DIA</p>
          <h1>Task<span>Manager</span></h1>
          <p className="subtitle">Um passo de cada vez. Você consegue.</p>
        </div>
      </header>

      <section className="dashboard" aria-label="Resumo das tarefas">
        <SummaryCard label="Total de tarefas" value={tasks.length} tone="total" />
        <SummaryCard label="Pendentes" value={pendingCount} tone="pending" />
        <SummaryCard label="Concluídas" value={completedCount} tone="completed" />
      </section>

      <section className="panel new-task-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">COMECE POR AQUI</p>
            <h2>Adicionar tarefa</h2>
          </div>
          <span className="heading-icon" aria-hidden="true">＋</span>
        </div>
        <form className="new-task-form" onSubmit={addTask}>
          <label className="sr-only" htmlFor="new-task-title">Título da tarefa</label>
          <input
            id="new-task-title"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (event.target.value.trim()) setTitleError("");
            }}
            placeholder="O que você precisa fazer?"
            maxLength={120}
            required
          />
          <label className="sr-only" htmlFor="new-task-priority">Prioridade</label>
          <select
            id="new-task-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as Priority)}
          >
            {Object.entries(priorityLabels).map(([value, label]) => (
              <option key={value} value={value}>Prioridade: {label}</option>
            ))}
          </select>
          <button className="primary-button" type="submit">Adicionar <span aria-hidden="true">→</span></button>
        </form>
        {titleError && <p className="form-error" role="alert">{titleError}</p>}
      </section>

      <section className="panel tasks-panel">
        <div className="section-heading tasks-heading">
          <div>
            <p className="eyebrow">NO SEU RITMO</p>
            <h2>Suas tarefas <span className="task-count">{tasks.length}</span></h2>
          </div>
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">Pesquisar tarefas</span>
            <input
              type="search"
              placeholder="Buscar tarefa..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        <div className="filters" role="group" aria-label="Filtrar tarefas">
          {([
            ["all", "Todas"],
            ["pending", "Pendentes"],
            ["completed", "Concluídas"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              className={`filter-button${filter === value ? " active" : ""}`}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
              {value === "pending" && <span>{pendingCount}</span>}
              {value === "completed" && <span>{completedCount}</span>}
            </button>
          ))}
        </div>

        <div className="task-list">
          {visibleTasks.length > 0 ? visibleTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              editing={editingId === task.id}
              editTitle={editTitle}
              editPriority={editPriority}
              onToggle={() => toggleTask(task.id)}
              onEdit={() => startEditing(task)}
              onDelete={() => removeTask(task.id, task.title)}
              onEditTitleChange={setEditTitle}
              onEditPriorityChange={setEditPriority}
              onSave={() => saveEdit(task.id)}
              onCancel={() => setEditingId(null)}
            />
          )) : (
            <div className="empty-state">
              <span aria-hidden="true">✦</span>
              <strong>{search ? "Nenhuma tarefa encontrada" : "Tudo em dia por aqui!"}</strong>
              <p>{search ? "Tente buscar por outro termo." : "Adicione uma tarefa para começar."}</p>
            </div>
          )}
        </div>
      </section>

      <footer>Feito para ajudar você a chegar mais longe <span aria-hidden="true">✦</span></footer>
    </main>
  );
}
