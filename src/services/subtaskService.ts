import type { Subtask, CreateSubtask } from "../types/subtask";
import { httpService } from "./httpService";

class SubtaskService extends httpService {
  // Busca as subtarefas de uma tarefa
  async getSubtasks(taskId: string): Promise<Subtask[]> {
    const response = await this.axios.get<Subtask[]>(
      `/subtasks/task-groups/${taskId}`,
    );

    return Array.isArray(response.data) ? response.data : [];
  }

  // Cria uma nova subtarefa
  async createSubtask(dados: CreateSubtask): Promise<{ id: string }> {
    const response = await this.axios.post("/subtasks", dados);

    return response.data;
  }

  // Edita a descrição de uma subtarefa
  async updateSubtask(id: string, description: string): Promise<void> {
    await this.axios.patch(`/subtasks/${id}/description`, {
      description,
    });
  }

  // Marca ou desmarca uma subtarefa como concluída
  async toggleSubtask(id: string): Promise<void> {
    await this.axios.patch(`/subtasks/${id}/toggle`);
  }

  // Deleta uma subtarefa
  async deleteSubtask(id: string): Promise<void> {
    await this.axios.delete(`/subtasks/${id}`);
  }
}

const subtaskService = new SubtaskService();

export const getSubtasks = (taskId: string) =>
  subtaskService.getSubtasks(taskId);

export const createSubtask = (dados: CreateSubtask) =>
  subtaskService.createSubtask(dados);

export const updateSubtask = (id: string, description: string) =>
  subtaskService.updateSubtask(id, description);

export const toggleSubtask = (id: string) =>
  subtaskService.toggleSubtask(id);

export const deleteSubtask = (id: string) =>
  subtaskService.deleteSubtask(id);
