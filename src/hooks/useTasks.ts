import { useCallback } from "react";
import {
    createTask,
    updateTask,
    archiveTask,
    activateTask,
    moveTask as moveTaskService,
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
    const addTask = useCallback(async (
        taskGroupId: string,
        position: number,
        dados: TaskData
    ) => {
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
    }, [refreshColumns]);

    // Edita uma tarefa
    const editTask = useCallback(async (id: string, dados: TaskData) => {
        await updateTask(id, {
            title: dados.title,
            description: dados.description,
            priority: dados.priority,
            assigneeId: dados.assigneeId || undefined,
            dueDate: dados.dueDate ? `${dados.dueDate}T00:00:00` : undefined
        });

        await refreshColumns();
    }, [refreshColumns]);

    // Move entre colunas ou reordena dentro da coluna
    const moveTask = useCallback(async (
        id: string,
        taskGroupId: string,
        newPosition: number,
        options?: { skipRefresh?: boolean; fromTaskGroupId?: string }
    ) => {
        await moveTaskService(
            id,
            taskGroupId,
            newPosition,
            options?.fromTaskGroupId
        );

        if (!options?.skipRefresh) {
            await refreshColumns();
        }
    }, [refreshColumns]);

    // Arquiva uma tarefa
    const archiveTaskById = useCallback(async (id: string) => {
        await archiveTask(id);
        await refreshColumns();
    }, [refreshColumns]);

    // Restaura uma tarefa arquivada
    const restoreTaskById = useCallback(async (id: string) => {
        await activateTask(id);
        await refreshColumns();
    }, [refreshColumns]);

    return {
        addTask,
        editTask,
        moveTask,
        archiveTask: archiveTaskById,
        restoreTask: restoreTaskById
    };
}
