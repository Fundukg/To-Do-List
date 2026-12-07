import { useState, useMemo, useEffect, type FormEvent } from "react";
import { useTodos } from "./hooks/useTodos";
import type { FilterType } from "./types/todo";
import "./App.scss";

const STORAGE_KEY = "todo_filter";
const FILTERS: { key: FilterType; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "active", label: "Активные" },
  { key: "completed", label: "Выполненные" },
];

export function App() {
  const { todos, addTodo, toggleTodo, deleteTodo, clearCompleted } =
    useTodos();
  const [nameValue, setNameValue] = useState("");
  const [descriptionValue, setDescriptionValue] = useState("");
  const [filter, setFilter] = useState<FilterType>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const isValid = FILTERS.some((f) => f.key === saved);
      return isValid ? (saved as FilterType) : "all";
    } catch {
      return "all";
    }
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nameValue.trim()) return;
    addTodo(nameValue, descriptionValue);
    setNameValue("");
    setDescriptionValue("");
  };

  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, filter);
    } catch (error) {
      console.error("Failed to save filter to localStorage:", error);
    }
  }, [filter]);

  const activeCount = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos],
  );

  const hasCompleted = todos.length > activeCount;

  return (
    <div className="todo-page">
      <main className="todo-card">
        <header className="todo-card__header">
          <h1 className="todo-card__title">Список задач</h1>
          <span className="todo-card__badge">
            {activeCount}{" "}
            {activeCount === 1
              ? "активная"
              : activeCount > 1 && activeCount < 5
                ? "активные"
                : "активных"}
          </span>
        </header>

        <form className="todo-form" onSubmit={handleSubmit}>
          <div className="todo-form__inputs">
            <input
              type="text"
              className="todo-form__input"
              placeholder="Название задачи"
              value={nameValue}
              onChange={(e) => setNameValue(e.target.value)}
              aria-label="Новая задача"
            />
            <input
              type="text"
              className="todo-form__input"
              placeholder="Описание задачи (необязательно)"
              value={descriptionValue}
              onChange={(e) => setDescriptionValue(e.target.value)}
              aria-label="Новая задача"
            />
          </div>
          <button
            type="submit"
            className="todo-form__btn"
            disabled={!nameValue.trim()}
          >
            Добавить
          </button>
        </form>

        <div className="todo-filters" role="tablist" aria-label="Фильтр задач">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={`todo-filters__btn ${
                filter === key ? "todo-filters__btn--active" : ""
              }`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {filteredTodos.length === 0 ? (
          <div className="todo-empty">
            {todos.length === 0
              ? "Список пока пуст. Добавьте первую задачу!"
              : "Нет задач в выбранной категории."}
          </div>
        ) : (
          <ul className="todo-list">
            {filteredTodos.map((todo) => (
              <li
                key={todo.id}
                className={`todo-item ${
                  todo.completed ? "todo-item--completed" : ""
                }`}
              >
                <label className="todo-item__label">
                  <input
                    type="checkbox"
                    className="todo-item__checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                  />
                  <span className="todo-item__custom-check" aria-hidden="true">
                    <svg viewBox="0 0 12 10" fill="none">
                      <path
                        d="M1 5.2L4.2 8.5L11 1.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div className="todo-item__content">
                    <span className="todo-item__text">{todo.name}</span>
                    {todo.description && (
                      <span className="todo-item__description">
                        {todo.description}
                      </span>
                    )}
                  </div>
                </label>

                <button
                  type="button"
                  className="todo-item__delete"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label={`Удалить задачу "${todo.name}"`}
                  title="Удалить"
                >
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M5 5L15 15M15 5L5 15"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}

        {todos.length > 0 && (
          <footer className="todo-footer">
            <span className="todo-footer__count">
              Всего задач: {todos.length}
            </span>
            {hasCompleted && (
              <button
                type="button"
                className="todo-footer__clear"
                onClick={clearCompleted}
              >
                Очистить выполненные
              </button>
            )}
          </footer>
        )}
      </main>
    </div>
  );
}

export default App;
