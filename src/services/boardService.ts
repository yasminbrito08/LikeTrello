import type { Board } from '../types/board';
import { httpService } from './httpService';

class BoardService extends httpService {

    async getBoards(projectId: string): Promise<Board[]> {
        const response = await this.axios.get(`/boards/project/${projectId}`);

        return response.data.boards;
    }
}

const boardService = new BoardService();

export const getBoards = (projectId: string) => boardService.getBoards(projectId);