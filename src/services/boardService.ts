import type { Board } from '../types/board';
import { httpService } from './httpService';

// Serviço responsável por realizar as operações relacionadas aos quadros
class BoardService extends httpService {

    // Busca todos os quadros cadastrados em um projeto
    async getBoards(projectId: string): Promise<Board[]> {
        const response = await this.axios.get(`/boards/project/${projectId}`);

        // Retorna a lista de quadros recebida do backend
        return response.data.boards;
    }

    // Cria um quadro novo dentro de um projeto
    async createBoard(name: string, projectId: string): Promise<{ id: string }> {

        // Envia o nome do quadro e o ID do projeto para o backend
        const response = await this.axios.post('/boards', {
            name,
            projectId
        });

        // Retorna o ID do quadro que acabou de ser criado
        return response.data;
    }

    async updateBoard(Id: string, name: string): Promise<void> {
        await this.axios.patch(`/boards/${Id}`, {
            name
        });
    }
}
// Cria uma instância do serviço para utilizar suas funções
const boardService = new BoardService();

// Disponibiliza a função de listar quadros para outras partes do frontend
export const getBoards = (projectId: string) => boardService.getBoards(projectId);

// Disponibiliza a função de criar quadros para outras partes do frontend
export const createBoard = (name: string, projectId: string) =>
    boardService.createBoard(name, projectId);

// Disponibiliza a função de atualizar quadros para outras partes do frontend
export const updateBoard = (Id: string, name: string) => boardService.updateBoard(Id, name);