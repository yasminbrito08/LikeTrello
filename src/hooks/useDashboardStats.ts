import { useEffect, useState } from "react";
import type { Project } from "../types/project";
import type { task } from "../types/task";
import { getBoards } from "../services/boardService";
import { getColumns } from "../services/columnService";
import { getTasksByColumn } from "../services/taskService";

export interface DashboardStats {
  activeProjects: number;
  tasksInProgress: number;
  overdueTasks: number;
  archivedTasks: number;
}

const EMPTY_STATS: DashboardStats = {
  activeProjects: 0,
  tasksInProgress: 0,
  overdueTasks: 0,
  archivedTasks: 0,
};

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function isOverdue(taskItem: task) {
  if (!taskItem.dueDate || taskItem.isArchived) return false;

  const due = new Date(taskItem.dueDate);
  if (Number.isNaN(due.getTime())) return false;

  return due < startOfToday();
}

export function useDashboardStats(projects: Project[]) {
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      const activeProjects = projects.filter((project) => !project.archived);

      if (activeProjects.length === 0) {
        if (active) {
          setStats(EMPTY_STATS);
          setLoading(false);
        }
        return;
      }

      setLoading(true);

      try {
        const boardsByProject = await Promise.all(
          activeProjects.map(async (project) => {
            try {
              const boards = await getBoards(project.id);
              return Array.isArray(boards) ? boards : [];
            } catch {
              return [];
            }
          }),
        );

        const boards = boardsByProject.flat().filter((board) => !board.isArchived);

        const columnsByBoard = await Promise.all(
          boards.map(async (board) => {
            try {
              const columns = await getColumns(board.id);
              return Array.isArray(columns) ? columns : [];
            } catch {
              return [];
            }
          }),
        );

        const columns = columnsByBoard.flat();

        const tasksByColumn = await Promise.all(
          columns.map(async (column) => {
            try {
              const [activeTasks, archivedTasks] = await Promise.all([
                getTasksByColumn(column.id, false),
                getTasksByColumn(column.id, true),
              ]);

              return [
                ...(Array.isArray(activeTasks) ? activeTasks : []),
                ...(Array.isArray(archivedTasks) ? archivedTasks : []),
              ];
            } catch {
              return [];
            }
          }),
        );

        const tasks = tasksByColumn.flat();
        const openTasks = tasks.filter((taskItem) => !taskItem.isArchived);

        if (!active) return;

        setStats({
          activeProjects: activeProjects.length,
          tasksInProgress: openTasks.length,
          overdueTasks: openTasks.filter(isOverdue).length,
          archivedTasks: tasks.filter((taskItem) => taskItem.isArchived).length,
        });
      } catch {
        if (active) setStats(EMPTY_STATS);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadStats();

    return () => {
      active = false;
    };
  }, [projects]);

  return { stats, loading };
}
