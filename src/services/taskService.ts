import type { task } from "../types/task";
import { httpService } from "./httpService";

class TaskService extends httpService {

    // Busca as tarefas de uma coluna, lista as arquivadas ou não
    async getTasksByColumn(
        taskGroupId: string,
        archived: boolean = false
    ): Promise<task[]> {
        const response = await this.axios.get("/tasks", {
            params: {
                taskGroupId,
                archived
            }
        });

        return response.data;
    }

    // Cria uma tarefa
    async createTask(dados: Partial<task>): Promise<{ id: string }> {
        const response = await this.axios.post("/tasks", dados);
        return response.data;
    }

    // Edita uma tarefa
    async updateTask(id: string, dados: Partial<task>): Promise<task> {
        const response = await this.axios.put(`/tasks/${id}`, dados);
        return response.data;
    }

    // Reordena uma tarefa dentro da mesma coluna
    async reorderTask(id: string, newPosition: number) {
        const response = await this.axios.patch(`/tasks/${id}/move`, {
            newPosition
        });

        return response.data;
    }

    // Move uma tarefa para outra coluna
    async moveTaskToColumn(id: string, taskGroupId: string) {
        const response = await this.axios.patch(`/tasks/${id}/task-group`, {
            taskGroupId
        });

        return response.data;
    }

    // Reativa uma tarefa arquivada
    async activateTask(id: string): Promise<void> {
        await this.axios.patch(`/tasks/${id}/activate`);
    }

    // Arquiva uma tarefa
    async archiveTask(id: string): Promise<void> {
        await this.axios.patch(`/tasks/${id}/archived`);
    }
}

const taskService = new TaskService();

export const getTasksByColumn = (
    taskGroupId: string,
    archived: boolean = false
) => taskService.getTasksByColumn(taskGroupId, archived);

export const createTask = (dados: Partial<task>) =>
    taskService.createTask(dados);

export const updateTask = (id: string, dados: Partial<task>) =>
    taskService.updateTask(id, dados);

export const reorderTask = (id: string, newPosition: number) =>
    taskService.reorderTask(id, newPosition);

export const moveTaskToColumn = (id: string, taskGroupId: string) =>
    taskService.moveTaskToColumn(id, taskGroupId);

/** Move entre colunas e/ou reordena na posição desejada */
export const moveTask = async (
    id: string,
    taskGroupId: string,
    newPosition: number,
    fromTaskGroupId?: string
) => {
    const changingColumn =
        fromTaskGroupId !== undefined && fromTaskGroupId !== taskGroupId;

    if (changingColumn) {
        await taskService.moveTaskToColumn(id, taskGroupId);
    }

    await taskService.reorderTask(id, newPosition);
};

export const activateTask = (id: string) => taskService.activateTask(id);

export const archiveTask = (id: string) => taskService.archiveTask(id);
