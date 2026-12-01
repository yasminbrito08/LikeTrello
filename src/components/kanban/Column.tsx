import type { Column as ColumnType } from "../../types/column";
import "./Column.css";

interface ColumnProps {
    column: ColumnType;
    onEdit: () => void;
    onArchive: () => void;
}

export default function Column ({ column, onEdit, onArchive }: ColumnProps) {
    return (
        <div className="kanban-column">
            <div className="kanban-column-header">
                <h3>{column.name}</h3>

                <span>{column.tasks.length}</span>

                <button
                    type="button"
                    onClick={onEdit}
                    className="kanban-column-edit"
                    >
                        Editar
                </button>

                <button
                    type="button"
                    onClick={onArchive}
                    className="kanban-column-archive"
                >
                    Arquivar
                </button>
            </div>

            <div className="kanban-column-tasks">
                {/* Espaço para cads das tarefas */}
            </div>
        </div>
    );
}