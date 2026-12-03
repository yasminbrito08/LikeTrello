import type { task } from "../../types/task";
import "./TaskCard.css";

interface TaskCardProps {
    task: task;
    archived: boolean;
    onEdit: () => void;
    onArchive: () => void;
    onRestore: () => void;
}

export default function TaskCard({
    task,
    archived,
    onEdit,
    onArchive,
    onRestore
}: TaskCardProps) {

    const prioridade = task.priority.toLowerCase();

    const dataFormatada = task.dueDate
        ? new Date(`${task.dueDate.slice(0, 10)}T00:00:00`).toLocaleDateString("pt-BR")
        : null;

    return (
        <div className="kanban-task-card">
            <h4>{task.title}</h4>

            <span className={`kanban-task-priority kanban-task-priority--${prioridade}`}>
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

            <div className="kanban-task-actions">
                {archived ? (
                    <button type="button" onClick={onRestore}>
                        Restaurar
                    </button>
                ) : (
                    <>
                        <button type="button" onClick={onEdit}>
                            Editar
                        </button>

                        <button type="button" onClick={onArchive}>
                            Arquivar
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}