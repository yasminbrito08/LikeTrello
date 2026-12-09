// Importa a classe responsável pela configuração das requisições HTTP
import { httpService } from "./httpService";

// Define os dados de um participante retornados pela API
export interface ProjectMember {
  userId: string;
  username: string;
  email: string;
  role: string;
  joinedAt: string;
}

// Define os dados necessários para adicionar um participante ao projeto
export interface AddProjectMember {
  userId: string;
  role: string;
}

// Serviço responsável pelas operações de gerenciamento de participantes
class ProjectMemberService extends httpService {

  // Busca todos os participantes de um projeto
  async getMembers(projectId: string): Promise<ProjectMember[]> {
    const response = await this.axios.get(
      `/projects/${projectId}/members`
    );

    // Retorna a lista de participantes recebida da API
    return response.data;
  }

  // Adiciona um novo participante ao projeto
  async addMember(
    projectId: string,
    data: AddProjectMember
  ): Promise<void> {
    await this.axios.post(`/projects/${projectId}/members`, data);
  }

  // Altera a função de um participante, tipo MEMBER ou ADMIN
  async updateMemberRole(
    projectId: string,
    userId: string,
    role: string
  ): Promise<void> {
    await this.axios.patch(
      `/projects/${projectId}/members/${userId}`,
      { role }
    );
  }

  // Remove um participante do projeto
  async removeMember(
    projectId: string,
    userId: string
  ): Promise<void> {
    await this.axios.delete(
      `/projects/${projectId}/members/${userId}`
    );
  }
}

// Cria uma instância do serviço pra reutilizar as operações
const projectMemberService = new ProjectMemberService();

// Exporta as funções pra que outros arquivos possam utilizar o serviço
export const getProjectMembers = (projectId: string) =>
  projectMemberService.getMembers(projectId);

export const addProjectMember = (
  projectId: string,
  data: AddProjectMember
) => projectMemberService.addMember(projectId, data);

export const updateProjectMemberRole = (
  projectId: string,
  userId: string,
  role: string
) => projectMemberService.updateMemberRole(projectId, userId, role);

export const removeProjectMember = (
  projectId: string,
  userId: string
) => projectMemberService.removeMember(projectId, userId);