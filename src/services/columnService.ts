import type { Column } from "../types/column";
import { httpService } from "./httpService";

class ColumnService extends httpService {
    
    // Busca coluna ligada a um quardo

    async getColumns(boardId: string): Promise<Column[]> {
        const response = await this.axios.get(`/task_group/board/${boardId}`);

        return response.data;
    }

    // Cria uma nova coluna

    async createColumn(name: string, position: number, boardId: string): Promise<void> {
        await this.axios.post("task_group", {name, position, boardId}

        );
    }

    // Editar o nome de uma coluna

    async updateColumn(id: string, name: string): Promise<void> {
        await this.axios.patch(`/task_group/${id}/rename`, {name}

        );
    }

    // Arquiva uma coluna

    async archiveColumn(id: string): Promise<void> {
        await this.axios.patch(`/task_group/${id}/archive`);
    }
}

const columnService = new ColumnService();

export const getColumns = (boardId: string) => columnService.getColumns(boardId);

export const createColumn = (name: string, position: number, boardId: string) => 
    columnService.createColumn(name, position, boardId);

export const updateColumn = (id: string, name: string) => 
    columnService.updateColumn(id, name);

export const archiveColumn = (id: string) =>
    columnService.archiveColumn(id);