import { useEffect, useMemo, useState } from "react";
import "./ProjectOverview.css";

import type { Project } from "../../types/project";
import type { Board } from "../../types/board";
import {
  getProjectMembers,
  type ProjectMember,
} from "../../services/projectMemberService";
import { useBoards } from "../../hooks/useBoards";
import { getColumns } from "../../services/columnService";
import { createBoard } from "../../services/boardService";
import BoardModal from "../kanban/BoardModal";
import Icon from "../ui/icon/icon";
import gridIcon from "../../Icons/grid";
import plusIcon from "../../Icons/plus";
import { showToast } from "../../contexts/ToastContext";

interface ProjectOverviewProps {
  project: Project;
  onOpenMembers: () => void;
  onOpenBoard: (boardId: string) => void;
  onCreateBoard: (boardId: string) => void;
}

function formatDate(value?: string) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString("pt-BR");
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function ProjectOverview({
  project,
  onOpenMembers,
  onOpenBoard,
  onCreateBoard,
}: ProjectOverviewProps) {
  const { boards, loading: loadingBoards, error: boardsError, refreshBoards } =
    useBoards(project.id);

  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [membersAvailable, setMembersAvailable] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [columnCounts, setColumnCounts] = useState<Record<string, number>>({});
  const [isCreateBoardModalOpen, setIsCreateBoardModalOpen] = useState(false);
  const [creatingBoard, setCreatingBoard] = useState(false);

  const activeBoards = useMemo(
    () => boards.filter((board) => !board.isArchived),
    [boards],
  );

  const createdAtLabel = formatDate(project.createdAt);
  const description = project.description?.trim() || "";
  const hasDescription = description.length > 0;
  const visibleMembers = members.slice(0, 3);
  const extraMembers = Math.max(members.length - visibleMembers.length, 0);
  const boardsAvailable = !boardsError;

  useEffect(() => {
    let active = true;

    async function loadMembers() {
      setLoadingMembers(true);

      try {
        const data = await getProjectMembers(project.id);
        if (!active) return;
        setMembers(Array.isArray(data) ? data : []);
        setMembersAvailable(true);
      } catch {
        if (!active) return;
        setMembers([]);
        setMembersAvailable(false);
      } finally {
        if (active) setLoadingMembers(false);
      }
    }

    loadMembers();

    return () => {
      active = false;
    };
  }, [project.id]);

  useEffect(() => {
    let active = true;

    async function loadColumnCounts() {
      const counts = await Promise.all(
        activeBoards.map(async (board) => {
          try {
            const columns = await getColumns(board.id);
            return [board.id, Array.isArray(columns) ? columns.length : 0] as const;
          } catch {
            return [board.id, 0] as const;
          }
        }),
      );

      if (active) {
        setColumnCounts(Object.fromEntries(counts));
      }
    }

    if (activeBoards.length > 0) {
      loadColumnCounts();
    } else {
      setColumnCounts({});
    }

    return () => {
      active = false;
    };
  }, [activeBoards]);

  async function handleCreateBoard(name: string) {
    if (creatingBoard) return;

    setCreatingBoard(true);

    try {
      const newBoard = await createBoard(name, project.id);
      refreshBoards();
      setIsCreateBoardModalOpen(false);
      showToast("Quadro criado com sucesso!");
      onCreateBoard(newBoard.id);
    } finally {
      setCreatingBoard(false);
    }
  }

  function boardAccent(board: Board, index: number) {
    if (board.colorHex) return board.colorHex;
    return index % 2 === 0 ? "#0079ff" : "#7c4dff";
  }

  return (
    <section className="visao-geral">
      {hasDescription && (
        <div className="visao-geral__descricao">
          <p>{description}</p>
        </div>
      )}

      <div className="visao-geral__meta">
        {createdAtLabel && (
          <div className="visao-geral__meta-item">
            <span className="visao-geral__meta-rotulo">Criado em</span>
            <strong>{createdAtLabel}</strong>
          </div>
        )}

        <div className="visao-geral__meta-item">
          <span className="visao-geral__meta-rotulo">Status</span>
          <span
            className={
              project.archived
                ? "visao-geral__status visao-geral__status--arquivado"
                : "visao-geral__status visao-geral__status--ativo"
            }
          >
            {project.archived ? "Arquivado" : "Ativo"}
          </span>
        </div>

        {membersAvailable && (
          <div className="visao-geral__meta-item">
            <span className="visao-geral__meta-rotulo">Membros</span>
            <button
              type="button"
              className="visao-geral__membros"
              onClick={onOpenMembers}
              aria-label="Ver membros do projeto"
            >
              {loadingMembers ? (
                <span className="visao-geral__membros-vazio">...</span>
              ) : members.length === 0 ? (
                <span className="visao-geral__membros-vazio">Sem membros</span>
              ) : (
                <>
                  {visibleMembers.map((member) => (
                    <span
                      key={member.userId}
                      className="visao-geral__avatar"
                      title={member.username}
                    >
                      {getInitials(member.username)}
                    </span>
                  ))}
                  {extraMembers > 0 && (
                    <span className="visao-geral__avatar visao-geral__avatar--extra">
                      +{extraMembers}
                    </span>
                  )}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {boardsAvailable && (
        <div className="visao-geral__quadros">
          <header className="visao-geral__quadros-cabecalho">
            <h2>Quadros do projeto</h2>
            <button
              type="button"
              className="visao-geral__botao-novo"
              onClick={() => setIsCreateBoardModalOpen(true)}
            >
              <span>+</span>
              Novo Quadro
            </button>
          </header>

          {loadingBoards && (
            <p className="visao-geral__carregando">Carregando quadros...</p>
          )}

          {!loadingBoards && (
            <div className="visao-geral__quadros-lista">
              {activeBoards.map((board, index) => (
                <button
                  key={board.id}
                  type="button"
                  className="visao-geral__quadro"
                  onClick={() => onOpenBoard(board.id)}
                >
                  <span
                    className="visao-geral__quadro-icone"
                    style={{
                      backgroundColor: `${boardAccent(board, index)}22`,
                      color: boardAccent(board, index),
                    }}
                  >
                    <Icon path={gridIcon} size={18} />
                  </span>

                  <span className="visao-geral__quadro-info">
                    <strong>{board.name}</strong>
                    <span>
                      {columnCounts[board.id] ?? 0}{" "}
                      {(columnCounts[board.id] ?? 0) === 1 ? "coluna" : "colunas"}
                    </span>
                  </span>
                </button>
              ))}

              <button
                type="button"
                className="visao-geral__quadro-novo"
                onClick={() => setIsCreateBoardModalOpen(true)}
              >
                <Icon path={plusIcon} size={22} />
                Novo Quadro
              </button>
            </div>
          )}
        </div>
      )}

      {isCreateBoardModalOpen && (
        <BoardModal
          onClose={() => {
            if (!creatingBoard) setIsCreateBoardModalOpen(false);
          }}
          onSave={handleCreateBoard}
        />
      )}
    </section>
  );
}

export default ProjectOverview;
