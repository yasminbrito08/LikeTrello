import {
    createTask,
    updateTask,
    archiveTask,
    activateTask
} from "../services/taskService";


interface TaskData {
    title: string;
    description: string | null;
    priority: string;
    assigneeId: string;
    dueDate: string | null;
}

export function useTasks(refreshColumns: () => Promise<void>) {

    // Cria uma tarefa
    async function addTask(taskGroupId: string, position: number, dados: TaskData) {
        await createTask({
            taskGroupId,
            title: dados.title,
            description: dados.description,
            priority: dados.priority,
            assigneeId: dados.assigneeId || undefined,
            position,
            dueDate: dados.dueDate ? `${dados.dueDate}T00:00:00` : undefined
        });

        await refreshColumns();
    }

    // Edita uma tarefa
    async function editTask(id: string, dados: TaskData) {
        await updateTask(id, {
            title: dados.title,
            description: dados.description,
            priority: dados.priority,
            assigneeId: dados.assigneeId || undefined,
            dueDate: dados.dueDate ? `${dados.dueDate}T00:00:00` : undefined
        });

        await refreshColumns();
    }

    // Arquiva uma tarefa
    async function archiveTaskById(id: string) {
        await archiveTask(id);
        await refreshColumns();
    }

    // Restaura uma tarefa arquivada
    async function restoreTaskById(id: string) {
        await activateTask(id);
        await refreshColumns();
    }

    return {
        addTask,
        editTask,
        archiveTask: archiveTaskById,
        restoreTask: restoreTaskById
    };
}
