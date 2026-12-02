import { useEffect, useState } from "react";
import type { Column as ColumnType } from "../../types/column";
import type { task } from "../../types/task";
import { getTasksByColumn } from "../../services/taskService";
import TaskCard from "./TaskCard";
import TaskModal, { type TaskFormData } from "./TaskModal";
import { useTasks } from "../../hooks/useTasks";
import "./Column.css";

interface ColumnProps {
    column: ColumnType;
    onEdit: () => void;
    onArchive: () => void;
}

export default function Column({
    column,
    onEdit,
    onArchive,
}: ColumnProps) {
    const [tasks, setTasks] = useState<task[]>([]);
    const [loadingTasks, setLoadingTasks] = useState(true);
    const [taskError, setTaskError] = useState("");
    const [selectedTask, setSelectedTask] = useState<task | undefined>();
    const [modalMode, setModalMode] = useState<"create" | "edit">("create");
    const [modalOpen, setModalOpen] = useState(false);
    const [showArchived, setShowArchived] = useState(false);

    // Busca as tarefas da coluna
    async function refreshTasks() {
        try {
            setLoadingTasks(true);
            setTaskError("");

            const data = await getTasksByColumn(column.id, showArchived);
            setTasks(data);
        } catch {
            setTaskError("Erro ao carregar tarefas");
        } finally {
            setLoadingTasks(false);
        }
    }

    const { addTask, editTask, archiveTask, restoreTask } =
        useTasks(refreshTasks);

    useEffect(() => {
        refreshTasks();
    }, [column.id, showArchived]);

    // Abre o modal para criar uma tarefa
    function openCreateModal() {
        setSelectedTask(undefined);
        setModalMode("create");
        setModalOpen(true);
    }

    // Abre o modal para editar uma tarefa
    function openEditModal(task: task) {
        setSelectedTask(task);
        setModalMode("edit");
        setModalOpen(true);
    }

    // Salva uma tarefa nova ou editada
    async function handleSave(dados: TaskFormData) {
        if (modalMode === "create") {
            const position =
                tasks.length === 0
                    ? 0
                    : Math.max(...tasks.map((task) => task.position)) + 1;

            await addTask(column.id, position, dados);
        } else if (selectedTask) {
            await editTask(selectedTask.id, dados);
        }

        setModalOpen(false);
    }

    // Arquiva uma tarefa
    async function handleArchiveTask(id: string) {
        await archiveTask(id);
    }

    // Restaura uma tarefa arquivada
    async function handleRestoreTask(id: string) {
        await restoreTask(id);
    }

    return (
        <div className="kanban-column">
            <div className="kanban-column-header">
                <h3>{column.name}</h3>

                <span>{tasks.length}</span>

                {!showArchived && (
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="kanban-task-add"
                        title="Adicionar tarefa"
                    >
                        +
                    </button>
                )}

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

            <button
                type="button"
                onClick={() => setShowArchived(!showArchived)}
            >
                {showArchived
                    ? "Ver tarefas ativas"
                    : "Ver tarefas arquivadas"}
            </button>

            <div className="kanban-column-tasks">
                {loadingTasks && <p>Carregando tarefas...</p>}

                {taskError && <p role="alert">{taskError}</p>}

                {!loadingTasks &&
                    !taskError &&
                    tasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            archived={showArchived}
                            onEdit={() => openEditModal(task)}
                            onArchive={() => handleArchiveTask(task.id)}
                            onRestore={() => handleRestoreTask(task.id)}
                        />
                    ))}
            </div>

            {modalOpen && (
                <TaskModal
                    mode={modalMode}
                    task={selectedTask}
                    users={[]}
                    onClose={() => setModalOpen(false)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
}