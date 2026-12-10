import type { Project } from "../types/project";
import { httpService } from "./httpService";

function mapProject(project: Record<string, unknown>, archived: boolean): Project {
  const description =
    typeof project.description === "string" ? project.description.trim() : undefined;

  return {
    id: String(project.id ?? project.projectId ?? ""),
    name: String(project.name ?? ""),
    taskCount: 0,
    ...(description ? { description } : {}),
    ...(typeof project.createdAt === "string" ? { createdAt: project.createdAt } : {}),
    archived:
      archived ||
      project.archived === true ||
      project.archivedAt != null,
  };
}

class ProjectService extends httpService {

  // Busca os projetos ativos
  async getProjects(): Promise<Project[]> {
    const response = await this.axios.get("/projects");

    return response.data.map((project: Record<string, unknown>) =>
      mapProject(project, false),
    );
  }

  // Busca os projetos arquivados
  async getArchivedProjects(): Promise<Project[]> {
    const response = await this.axios.get("/projects/archived");

    return response.data.map((project: Record<string, unknown>) =>
      mapProject(project, true),
    );
  }

  // Busca um projeto específico quando o endpoint estiver disponível
  async getProject(id: string): Promise<Project> {
    const response = await this.axios.get(`/projects/${id}`);
    return mapProject(response.data as Record<string, unknown>, false);
  }

  // Cria um projeto enviando apenas o nome
  async createProject(name: string): Promise<void> {
    await this.axios.post("/projects", { name });
  }

  // Atualiza o nome de um projeto
  async updateProject(id: string, name: string): Promise<void> {
    await this.axios.put(`/projects/${id}`, { name });
  }

  // Arquiva um projeto
  async archiveProject(id: string): Promise<void> {
    await this.axios.patch(`/projects/${id}/archive`);
  }

  // Restaura um projeto arquivado
  async restoreProject(id: string): Promise<void> {
    await this.axios.patch(`/projects/${id}/restore`);
  }
}

const projectService = new ProjectService();

export const getProjects = () => projectService.getProjects();
export const getArchivedProjects = () => projectService.getArchivedProjects();
export const getProject = (id: string) => projectService.getProject(id);
export const createProject = (name: string) => projectService.createProject(name);
export const updateProject = (id: string, name: string) =>
  projectService.updateProject(id, name);
export const archiveProject = (id: string) => projectService.archiveProject(id);
export const restoreProject = (id: string) => projectService.restoreProject(id);
