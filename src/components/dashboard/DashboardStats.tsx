import Icon from "../ui/icon/icon";
import folderIcon from "../../Icons/folder";
import clipboardIcon from "../../Icons/clipboard";
import clockIcon from "../../Icons/clock";
import checkIcon from "../../Icons/check";
import type { DashboardStats as Stats } from "../../hooks/useDashboardStats";
import "./DashboardStats.css";

interface DashboardStatsProps {
  stats: Stats;
  loading?: boolean;
}

function formatMetric(value: number) {
  return String(value).padStart(2, "0");
}

function DashboardStats({ stats, loading = false }: DashboardStatsProps) {
  const cards = [
    {
      key: "projects",
      label: "Projetos",
      value: stats.activeProjects,
      hint: "Projetos ativos",
      icon: folderIcon,
      tone: "blue",
    },
    {
      key: "tasks",
      label: "Tarefas",
      value: stats.tasksInProgress,
      hint: "Em andamento",
      icon: clipboardIcon,
      tone: "orange",
    },
    {
      key: "overdue",
      label: "Prazos",
      value: stats.overdueTasks,
      hint: "Tarefas atrasadas",
      icon: clockIcon,
      tone: "red",
    },
    {
      key: "done",
      label: "Concluídas",
      value: stats.archivedTasks,
      hint: "Tarefas arquivadas",
      icon: checkIcon,
      tone: "green",
    },
  ] as const;

  return (
    <section className="dashboard-stats" aria-label="Indicadores gerais">
      <h2 className="dashboard-stats__titulo">Indicadores gerais</h2>

      {loading && (
        <p className="dashboard-stats__carregando">Atualizando indicadores...</p>
      )}

      <div className="dashboard-stats__grid">
        {cards.map((card) => (
          <article
            key={card.key}
            className={`dashboard-stats__card dashboard-stats__card--${card.tone}`}
          >
            <div className="dashboard-stats__topo">
              <span className="dashboard-stats__icone" aria-hidden="true">
                <Icon path={card.icon} size={18} />
              </span>
              <span className="dashboard-stats__rotulo">{card.label}</span>
            </div>

            <strong className="dashboard-stats__valor">
              {formatMetric(card.value)}
            </strong>
            <span className="dashboard-stats__dica">{card.hint}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default DashboardStats;
