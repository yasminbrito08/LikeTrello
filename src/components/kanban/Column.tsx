import { useEffect, useRef, useState } from "react";
import type { Column as ColumnType } from "../../types/column";
import type { task } from "../../types/task";
import { getTasksByColumn } from "../../services/taskService";
import TaskCard from "./TaskCard";
import TaskModal, { type TaskFormData } from "./TaskModal";
import { useTasks } from "../../hooks/useTasks";
import { useTaskDrag } from "./TaskDragContext";
import "./Column.css";

interface ColumnProps {
    column: ColumnType;
    columns: { id: string; name: string }[];
    users: { id: string; name: string }[];
    onEdit: () => void;
    onArchive: () => void;
}

function sortByPosition(list: task[]) {
    return [...list].sort((a, b) => a.position - b.position);
}

function withSequentialPositions(list: task[]) {
    return list.map((item, index) => ({ ...item, position: index }));
}

export default function Column({
    column,
    columns,
    users,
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
    const [isColumnMenuOpen, setIsColumnMenuOpen] = useState(false);
    const columnMenuRef = useRef<HTMLDivElement>(null);
    const tasksRef = useRef(tasks);
    const showArchivedRef = useRef(showArchived);

    tasksRef.current = tasks;
    showArchivedRef.current = showArchived;

    const {
        dragging,
        dropTargetColumnId,
        getDragging,
        registerColumn,
        setDropTargetColumnId,
        handleDropOnColumn,
    } = useTaskDrag();

    // Busca as tarefas da coluna
    async function refreshTasks() {
        try {
            setTaskError("");

            const data = await getTasksByColumn(
                column.id,
                showArchivedRef.current
            );

            setTasks(sortByPosition(data));
        } catch {
            setTaskError("Erro ao carregar tarefas");
        } finally {
            setLoadingTasks(false);
        }
    }

    const { addTask, editTask, archiveTask, restoreTask } =
        useTasks(refreshTasks);

    useEffect(() => {
        setLoadingTasks(true);
        refreshTasks();
    }, [column.id, showArchived]);

    // Mantém a API da coluna sempre atualizada no contexto de DnD
    useEffect(() => {
        return registerColumn(column.id, {
            refresh: refreshTasks,
            getTaskCount: () => tasksRef.current.length,
            removeTask: (taskId) => {
                setTasks((current) =>
                    withSequentialPositions(
                        current.filter((item) => item.id !== taskId)
                    )
                );
            },
            insertTask: (taskItem, index) => {
                setTasks((current) => {
                    const next = current.filter(
                        (item) => item.id !== taskItem.id
                    );

                    const clampedIndex = Math.max(
                        0,
                        Math.min(index, next.length)
                    );

                    next.splice(clampedIndex, 0, taskItem);
                    return withSequentialPositions(next);
                });
            },
            reorderLocal: (taskId, toIndex) => {
                setTasks((current) => {
                    const fromIndex = current.findIndex(
                        (item) => item.id === taskId
                    );

                    if (fromIndex < 0 || fromIndex === toIndex) return current;

                    const next = [...current];
                    const [moved] = next.splice(fromIndex, 1);
                    const insertIndex =
                        fromIndex < toIndex ? toIndex - 1 : toIndex;

                    const clampedIndex = Math.max(
                        0,
                        Math.min(insertIndex, next.length)
                    );

                    next.splice(clampedIndex, 0, moved);
                    return withSequentialPositions(next);
                });
            },
        });
    }, [column.id, registerColumn, showArchived]);

    // Fecha o menu da coluna ao clicar fora dele.
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                columnMenuRef.current &&
                !columnMenuRef.current.contains(event.target as Node)
            ) {
                setIsColumnMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    function openCreateModal() {
        setSelectedTask(undefined);
        setModalMode("create");
        setModalOpen(true);
    }

    function openEditModal(taskItem: task) {
        setSelectedTask(taskItem);
        setModalMode("edit");
        setModalOpen(true);
    }

    async function handleSave(dados: TaskFormData) {
        if (modalMode === "create") {
            const position =
                tasks.length === 0
                    ? 0
                    : Math.max(...tasks.map((taskItem) => taskItem.position)) +
                    1;

            await addTask(column.id, position, dados);
        } else if (selectedTask) {
            await editTask(selectedTask.id, dados);
        }

        setModalOpen(false);
    }

    async function handleArchiveTask(id: string) {
        await archiveTask(id);
    }

    async function handleRestoreTask(id: string) {
        await restoreTask(id);
    }

    function handleColumnDragOver(event: React.DragEvent<HTMLDivElement>) {
        if (showArchivedRef.current || !getDragging()) return;

        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setDropTargetColumnId(column.id);
    }

    async function handleColumnDrop(event: React.DragEvent<HTMLDivElement>) {
        if (showArchivedRef.current || !getDragging()) return;

        event.preventDefault();
        event.stopPropagation();
        await handleDropOnColumn(column.id);
    }

    const isDropTarget =
        !showArchived &&
        dropTargetColumnId === column.id &&
        dragging !== null &&
        dragging.fromColumnId !== column.id;

    return (
        <div
            className={[
                "kanban-column",
                "transition-all duration-200 ease-out",
                isDropTarget
                    ? "ring-2 ring-sky-300 bg-sky-50/70 scale-[1.01]"
                    : "",
            ]
                .filter(Boolean)
                .join(" ")}
            onDragOver={handleColumnDragOver}
            onDrop={handleColumnDrop}
            onDragLeave={(event) => {
                // Só limpa se o ponteiro saiu da coluna de verdade
                if (
                    dropTargetColumnId === column.id &&
                    !event.currentTarget.contains(event.relatedTarget as Node)
                ) {
                    setDropTargetColumnId(null);
                }
            }}
        >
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

                <div className="kanban-column-menu" ref={columnMenuRef}>
                    <button
                        type="button"
                        className="kanban-column-menu-toggle"
                        aria-label="Opções da coluna"
                        aria-expanded={isColumnMenuOpen}
                        onClick={() => setIsColumnMenuOpen(!isColumnMenuOpen)}
                    >
                        ⋮
                    </button>

                    {isColumnMenuOpen && (
                        <div className="kanban-column-menu-options">
                            <button
                                type="button"
                                className="kanban-column-edit"
                                onClick={() => {
                                    setIsColumnMenuOpen(false);
                                    onEdit();
                                }}
                            >
                                Editar
                            </button>

                            <button
                                type="button"
                                className="kanban-column-archive"
                                onClick={() => {
                                    setIsColumnMenuOpen(false);
                                    onArchive();
                                }}
                            >
                                Arquivar
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <button
                type="button"
                className="kanban-column-archived-toggle"
                onClick={() => setShowArchived(!showArchived)}
            >
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <rect x="3" y="3" width="18" height="5" rx="1" />
                    <path d="M5 8v13h14V8" />
                    <path d="M10 12h4" />
                </svg>

                {showArchived
                    ? "Ver tarefas ativas"
                    : "Ver tarefas arquivadas"}
            </button>

            <div
                className={[
                    "kanban-column-tasks",
                    "min-h-24 transition-colors duration-200 ease-out",
                    isDropTarget ? "rounded-lg bg-sky-100/50" : "",
                ]
                    .filter(Boolean)
                    .join(" ")}
            >
                {loadingTasks && <p>Carregando tarefas...</p>}

                {taskError && <p role="alert">{taskError}</p>}

                {!loadingTasks &&
                    !taskError &&
                    tasks.map((taskItem, index) => (
                        <TaskCard
                            key={taskItem.id}
                            task={taskItem}
                            columnId={column.id}
                            index={index}
                            archived={showArchived}
                            columns={columns}
                            users={users}
                            onEdit={() => openEditModal(taskItem)}
                            onArchive={() => handleArchiveTask(taskItem.id)}
                            onRestore={() => handleRestoreTask(taskItem.id)}
                        />
                    ))}

                {!loadingTasks &&
                    !taskError &&
                    tasks.length === 0 &&
                    dragging &&
                    !showArchived && (
                        <div className="rounded-lg border-2 border-dashed border-sky-300 bg-sky-50/80 px-3 py-8 text-center text-sm text-sky-700 transition-all duration-200 ease-out">
                            Solte a tarefa aqui
                        </div>
                    )}
            </div>

            {modalOpen && (
                <TaskModal
                    mode={modalMode}
                    task={selectedTask}
                    users={users}
                    onClose={() => setModalOpen(false)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
}