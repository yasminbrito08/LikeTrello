import { useCallback } from "react";
import {
    createTask,
    updateTask,
    archiveTask,
    activateTask,
    moveTask as moveTaskService,
} from "../services/taskService";
import { showToast } from "../contexts/ToastContext";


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
            assigneeId: dados.assigneeId || null,
            position,
            dueDate: dados.dueDate ? `${dados.dueDate}T00:00:00` : undefined
        });

        await refreshColumns();
        showToast("Tarefa criada com sucesso!");
    }, [refreshColumns]);

    // Edita uma tarefa
    const editTask = useCallback(async (id: string, dados: TaskData) => {
        await updateTask(id, {
            title: dados.title,
            description: dados.description,
            priority: dados.priority,
            assigneeId: dados.assigneeId || null,
            dueDate: dados.dueDate ? `${dados.dueDate}T00:00:00` : undefined
        });

        await refreshColumns();
        showToast("Tarefa atualizada com sucesso!");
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

        showToast("Tarefa movida com sucesso!");
    }, [refreshColumns]);

    // Arquiva uma tarefa
    const archiveTaskById = useCallback(async (id: string) => {
        await archiveTask(id);
        await refreshColumns();
        showToast("Tarefa arquivada com sucesso!");
    }, [refreshColumns]);

    // Restaura uma tarefa arquivada
    const restoreTaskById = useCallback(async (id: string) => {
        await activateTask(id);
        await refreshColumns();
        showToast("Tarefa restaurada com sucesso!");
    }, [refreshColumns]);

    return {
        addTask,
        editTask,
        moveTask,
        archiveTask: archiveTaskById,
        restoreTask: restoreTaskById
    };
}