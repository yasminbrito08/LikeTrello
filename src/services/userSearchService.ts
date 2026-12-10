import { httpService } from "./httpService";

// Define os dados de cada usuário encontrado na pesquisa
export interface UserSummary {
  id: string;
  username: string;
  email: string;
  isActive: boolean;
}

// Pesquisa usuários cadastrados
class UserSearchService extends httpService {

  // Busca usuários pelo nome ou outro termo informado
  async searchUsers(query: string): Promise<UserSummary[]> {
    const response = await this.axios.get<UserSummary[]>("/users", {
      params: { query },
    });

    return Array.isArray(response.data) ? response.data : [];
  }
}

// Cria uma instância para reutilizar o serviço
const userSearchService = new UserSearchService();

// Disponibiliza a pesquisa para os componentes que precisarem dela
export const searchUsers = (query: string) =>
  userSearchService.searchUsers(query);
