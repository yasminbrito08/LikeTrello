import type { Column } from "../types/column";
import { httpService } from "./httpService";

class ColumnService extends httpService {

    // Busca as colunas ligadas a um quadro
    async getColumns(boardId: string): Promise<Column[]> {
        const response = await this.axios.get<Column[]>(
            `/task-groups/board/${boardId}`
        );

        // O backend retorna uma lista diretamente
        return response.data;
    }

    // Cria uma nova coluna
    async createColumn(name: string, position: number, boardId: string): Promise<void> {
        await this.axios.post("/task-groups", { name, position, boardId });
    }

    // Edita o nome de uma coluna
    async updateColumn(id: string, name: string): Promise<void> {
        await this.axios.patch(`/task-groups/${id}/rename`, { name });
    }

    // Arquiva uma coluna
    async archiveColumn(id: string): Promise<void> {
        await this.axios.patch(`/task-groups/${id}/archive`);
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