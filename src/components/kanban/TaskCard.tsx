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
    return (
        <div className="kanban-task-card">
            <h4>{task.title}</h4>

            <span className="kanban-task-priority">
                {task.priority}
            </span>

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