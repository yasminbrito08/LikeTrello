import type { task } from "../../types/task";
import { useTaskDrag } from "./TaskDragContext";
import "./TaskCard.css";

interface TaskCardProps {
    task: task;
    columnId: string;
    index: number;
    archived: boolean;
    users: { id: string; name: string }[];
    onEdit: () => void;
    onArchive: () => void;
    onRestore: () => void;
}

export default function TaskCard({
    task,
    columnId,
    index,
    archived,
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

    const prioridade = task.priority.toLowerCase();
    const isDragging = dragging?.task.id === task.id;

    // Identifica o responsável pela tarefa
    const responsavel = users.find(
        (user) => user.id === task.assigneeId
    );

    const dataFormatada = task.dueDate
        ? new Date(
              `${task.dueDate.slice(0, 10)}T00:00:00`
          ).toLocaleDateString("pt-BR")
        : null;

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

    return (
        <div
            className={[
                "kanban-task-card",
                "transition-all duration-200 ease-out",
                archived ? "" : "cursor-grab active:cursor-grabbing",
                isDragging
                    ? "opacity-40 scale-95 rotate-1 shadow-lg ring-2 ring-slate-300"
                    : "opacity-100 scale-100 rotate-0 hover:-translate-y-0.5 hover:shadow-md",
            ]
                .filter(Boolean)
                .join(" ")}
            draggable={!archived}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            <h4>{task.title}</h4>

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
                        onClick={onRestore}
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        Restaurar
                    </button>
                ) : (
                    <>
                        <button
                            type="button"
                            onClick={onEdit}
                            onMouseDown={(event) => event.stopPropagation()}
                        >
                            Editar
                        </button>

                        <button
                            type="button"
                            onClick={onArchive}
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