import { useEffect, useRef, useState } from "react";
import type { task } from "../../types/task";
import { useTaskDrag } from "./TaskDragContext";
import "./TaskCard.css";

interface TaskCardProps {
    task: task;
    columnId: string;
    index: number;
    archived: boolean;
    columns: { id: string; name: string }[];
    users: { id: string; name: string }[];
    onEdit: () => void;
    onArchive: () => void;
    onRestore: () => void;
}

type MenuView = "closed" | "main" | "columns";

export default function TaskCard({
    task,
    columnId,
    index,
    archived,
    columns,
    users,
    onEdit,
    onArchive,
    onRestore,
}: TaskCardProps) {
    const {
        dragging,
        getDragging,
        startDrag,
        endDrag,
        setDropTargetColumnId,
        handleDropOnColumn,
    } = useTaskDrag();

    const [menuView, setMenuView] = useState<MenuView>("closed");
    const [moving, setMoving] = useState(false);
    const [moveError, setMoveError] = useState("");
    const menuRef = useRef<HTMLDivElement>(null);

    const prioridade = task.priority.toLowerCase();
    const isDragging = dragging?.task.id === task.id;

    const availableColumns = columns.filter((column) => column.id !== columnId);

    // Identifica o responsável pela tarefa
    const responsavel = users.find(
        (user) => user.id === task.assigneeId
    );

    const dataFormatada = task.dueDate
        ? new Date(
              `${task.dueDate.slice(0, 10)}T00:00:00`
          ).toLocaleDateString("pt-BR")
        : null;

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setMenuView("closed");
                setMoveError("");
            }
        }

        if (menuView !== "closed") {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [menuView]);

    function handleDragStart(event: React.DragEvent<HTMLDivElement>) {
        if (archived) return;

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task.id);
        startDrag(task, columnId, index);
    }

    function handleDragEnd() {
        endDrag();
    }

    function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
        const current = getDragging();
        if (archived || !current || current.task.id === task.id) return;

        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = "move";
        setDropTargetColumnId(columnId);
    }

    async function handleDrop(event: React.DragEvent<HTMLDivElement>) {
        const current = getDragging();
        if (archived || !current || current.task.id === task.id) return;

        event.preventDefault();
        event.stopPropagation();
        await handleDropOnColumn(columnId, index);
    }

    function handleCardClick() {
        if (archived || isDragging || menuView !== "closed") return;
        onEdit();
    }

    function handleCardKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (archived) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onEdit();
        }
    }

    async function handleMoveToColumn(targetColumnId: string) {
        if (moving || targetColumnId === columnId) return;

        setMoving(true);
        setMoveError("");

        try {
            startDrag(task, columnId, index);
            await handleDropOnColumn(targetColumnId);
            setMenuView("closed");
        } catch {
            setMoveError("Não foi possível mover a tarefa.");
            endDrag();
        } finally {
            setMoving(false);
        }
    }

    return (
        <div
            className={[
                "kanban-task-card",
                "transition-all duration-200 ease-out",
                archived ? "" : "cursor-pointer",
                isDragging
                    ? "opacity-40 scale-95 rotate-1 shadow-lg ring-2 ring-slate-300"
                    : "opacity-100 scale-100 rotate-0 hover:-translate-y-0.5 hover:shadow-md",
            ]
                .filter(Boolean)
                .join(" ")}
            role={archived ? undefined : "button"}
            tabIndex={archived ? undefined : 0}
            aria-label={archived ? undefined : `Abrir tarefa ${task.title}`}
            draggable={!archived}
            onClick={handleCardClick}
            onKeyDown={handleCardKeyDown}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            <div className="kanban-task-card__header">
                <h4>{task.title}</h4>

                {!archived && (
                    <div className="kanban-task-menu" ref={menuRef}>
                        <button
                            type="button"
                            className="kanban-task-menu__toggle"
                            aria-label={`Opções da tarefa ${task.title}`}
                            aria-expanded={menuView !== "closed"}
                            onClick={(event) => {
                                event.stopPropagation();
                                setMoveError("");
                                setMenuView((current) =>
                                    current === "closed" ? "main" : "closed",
                                );
                            }}
                            onMouseDown={(event) => event.stopPropagation()}
                        >
                            ⋮
                        </button>

                        {menuView === "main" && (
                            <div
                                className="kanban-task-menu__dropdown"
                                onClick={(event) => event.stopPropagation()}
                            >
                                <button
                                    type="button"
                                    onClick={() => setMenuView("columns")}
                                    disabled={availableColumns.length === 0}
                                >
                                    Mudar de coluna
                                </button>
                            </div>
                        )}

                        {menuView === "columns" && (
                            <div
                                className="kanban-task-menu__dropdown"
                                onClick={(event) => event.stopPropagation()}
                            >
                                <button
                                    type="button"
                                    className="kanban-task-menu__back"
                                    onClick={() => setMenuView("main")}
                                    disabled={moving}
                                >
                                    ← Voltar
                                </button>

                                {availableColumns.length === 0 ? (
                                    <p className="kanban-task-menu__empty">
                                        Nenhuma outra coluna disponível.
                                    </p>
                                ) : (
                                    availableColumns.map((column) => (
                                        <button
                                            key={column.id}
                                            type="button"
                                            disabled={moving}
                                            onClick={() =>
                                                handleMoveToColumn(column.id)
                                            }
                                        >
                                            {column.name}
                                        </button>
                                    ))
                                )}

                                {moveError && (
                                    <p
                                        className="kanban-task-menu__error"
                                        role="alert"
                                    >
                                        {moveError}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <span
                className={`kanban-task-priority kanban-task-priority--${prioridade}`}
            >
                {prioridade === "high"
                    ? "Alta"
                    : prioridade === "medium"
                      ? "Média"
                      : "Baixa"}
            </span>

            {dataFormatada && (
                <div className="kanban-task-date">
                    Prazo: {dataFormatada}
                </div>
            )}

            <div className="kanban-task-assignee">
                <span className="kanban-task-assignee-avatar">
                    {responsavel
                        ? responsavel.name.charAt(0).toUpperCase()
                        : "?"}
                </span>

                <span>
                    {responsavel
                        ? responsavel.name
                        : task.assigneeId
                          ? "Responsável indisponível"
                          : "Sem responsável"}
                </span>
            </div>

            <div className="kanban-task-actions">
                {archived ? (
                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            onRestore();
                        }}
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        Restaurar
                    </button>
                ) : (
                    <>
                        <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                onEdit();
                            }}
                            onMouseDown={(event) => event.stopPropagation()}
                        >
                            Editar
                        </button>

                        <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                onArchive();
                            }}
                            onMouseDown={(event) => event.stopPropagation()}
                        >
                            Arquivar
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
