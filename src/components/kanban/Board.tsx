import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBoards } from "../../hooks/useBoards";
import { useColumns } from "../../hooks/useColumns";
import { useTasks } from "../../hooks/useTasks";
import Column from "./Column";
import "./Board.css";
import ColumnModal from "./ColumnModal";
import BoardModal from "./BoardModal";
import Button from "../ui/button/Button";
import type { Column as ColumnType } from "../../types/column";
import { createBoard, updateBoard } from "../../services/boardService";
import type { Board as BoardType } from "../../types/board";
import { TaskDragProvider } from "./TaskDragContext";
import { getProjectMembers } from "../../services/projectMemberService";
import { showToast } from "../../contexts/ToastContext";

interface boardProps {
  projectId: string;
  initialBoardId?: string;
}

export default function Board({ projectId, initialBoardId }: boardProps) {
  const { boards, loading, error, refreshBoards } = useBoards(projectId);
  const [selectedBoardId, setSelectedBoardId] = useState(initialBoardId ?? "");
  const [isCreateBoardModalOpen, setIsCreateBoardModalOpen] = useState(false);
  const [creatingBoard, setCreatingBoard] = useState(false);
  const [boardError, setBoardError] = useState("");
  const [editingBoard, setEditingBoard] = useState<BoardType | null>(null);
  const [isBoardMenuOpen, setisBoardMenuOpen] = useState(false);
  const boardMenuRef = useRef<HTMLDivElement>(null);
  const [isBoardSelectOpen, setIsBoardSelectOpen] = useState(false);
  const boardSelectRef = useRef<HTMLDivElement>(null);
  const [headerContainer, setHeaderContainer] = useState<HTMLElement | null>(null);

  // Responsáveis disponíveis no projeto
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);

  // Busca os participantes do projeto
  useEffect(() => {
    let active = true;

    setUsers([]);

    getProjectMembers(projectId)
      .then(members => {
        if (active) {
          setUsers(members.map(member => ({
            id: member.userId,
            name: member.username
          })));
        }
      })
      .catch(error => {
        if (active) {
          console.error("Erro ao carregar participantes:", error);
        }
      });

    return () => {
      active = false;
    };
  }, [projectId]);


  // Localiza o espaço destinado aos controles do quadros.
  useEffect(() => {
    setHeaderContainer(document.getElementById("kanban-board-controls"));
  }, []);

  // Mantém o quadro selecionado alinhado com a visão geral.
  useEffect(() => {
    if (initialBoardId) {
      setSelectedBoardId(initialBoardId);
    }
  }, [initialBoardId]);

  // Fecha o menu do quadro ao clicar fora dele.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        boardMenuRef.current &&
        !boardMenuRef.current.contains(event.target as Node)
      ) {
        setisBoardMenuOpen(false);
      }

      if (
        boardSelectRef.current &&
        !boardSelectRef.current.contains(event.target as Node)
      ) {
        setIsBoardSelectOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Filtra apenas os quadros que não estão arquivados.
  const activeBoards = boards.filter((board) => !board.isArchived);

  // Localiza o quadro selecionado ou seleciona o primeiro disponível.
  const selectedBoard =
    activeBoards.find((board) => board.id === selectedBoardId) ??
    activeBoards[0];

  // Cria um novo quadro e atualiza a lista.
  async function handleCreateBoard(name: string) {

    if (creatingBoard) return;

    setCreatingBoard(true);
    setBoardError("");

    try {
      // Envia o nome e o projeto ao qual o quadro pertence.
      const newBoard = await createBoard(name, projectId);

      // Atualiza a lista de quadros.
      refreshBoards();

      // Seleciona o quadro recém-criado.
      setSelectedBoardId(newBoard.id);
      setIsCreateBoardModalOpen(false);
      showToast("Quadro criado com sucesso!");
    } catch {
      setBoardError("Não foi possível criar o quadro.");
      showToast("Não foi possível criar o quadro.", "error");
      throw new Error("Erro ao criar quadro.");
    } finally {
      setCreatingBoard(false);
    }
  }

  async function handleEditBoard(name: string) {
    if (!editingBoard) return;

    await updateBoard(editingBoard.id, name);

    refreshBoards();
    setEditingBoard(null);
    showToast("Quadro atualizado com sucesso!");
  }

  if (loading) {
    return <p>Carregando quadros...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="kanban-board">
      {headerContainer && createPortal(
        <div className="kanban-board-header">
          {activeBoards.length > 0 && (
            <div
              className="kanban-board-select"
              ref={boardSelectRef}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setIsBoardSelectOpen(false);
                  boardSelectRef.current
                    ?.querySelector("button")
                    ?.focus();
                }
              }}
            >
              <button
                type="button"
                className="kanban-board-select-toggle"
                aria-label={`Selecionar quadro: ${selectedBoard?.name ?? ""}`}
                aria-expanded={isBoardSelectOpen}
                onClick={() => setIsBoardSelectOpen(!isBoardSelectOpen)}
              >
                <span>{selectedBoard?.name}</span>
                <span
                  aria-hidden="true"
                  className={`kanban-board-select-arrow ${isBoardSelectOpen ? "kanban-board-select-arrow--open" : ""
                    }`}
                />
              </button>

              {isBoardSelectOpen && (
                <div className="kanban-board-select-options">
                  {activeBoards.map((board) => (
                    <button
                      key={board.id}
                      type="button"
                      className={
                        board.id === selectedBoard?.id
                          ? "kanban-board-select-option--active"
                          : ""
                      }
                      aria-pressed={board.id === selectedBoard?.id}
                      onClick={() => {
                        setSelectedBoardId(board.id);
                        setIsBoardSelectOpen(false);
                        boardSelectRef.current
                          ?.querySelector("button")
                          ?.focus();
                      }}
                    >
                      {board.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <Button
            texto="+ Novo Quadro"
            aoClicar={() => {
              setBoardError("");
              setIsCreateBoardModalOpen(true);
            }}
            desabilitado={creatingBoard}
          />

          {selectedBoard && (
            <div className="kanban-board-menu" ref={boardMenuRef}>
              <button
                type="button"
                className="kanban-board-menu-toggle"
                aria-label="Opções do quadro"
                aria-expanded={isBoardMenuOpen}
                onClick={() => setisBoardMenuOpen(!isBoardMenuOpen)}
              >
                ⋮
              </button>

              {isBoardMenuOpen && (
                <div className="kanban-board-menu-options">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBoard(selectedBoard);
                      setisBoardMenuOpen(false);
                    }}
                  >
                    Editar Quadro
                  </button>
                </div>
              )}
            </div>
          )}

        </div>,
        headerContainer
      )}

      {boardError && <p role="alert">{boardError}</p>}

      {isCreateBoardModalOpen && (
        <BoardModal
          onClose={() => setIsCreateBoardModalOpen(false)}
          onSave={handleCreateBoard}
        />
      )}

      {editingBoard && (
        <BoardModal
          title="Editar Quadro"
          initialName={editingBoard.name}
          onClose={() => setEditingBoard(null)}
          onSave={handleEditBoard}
        />
      )}

      {selectedBoard ? (
        <BoardColumns
          key={selectedBoard.id}
          boardId={selectedBoard.id}
          users={users}
        />
      ) : (
        <p>Nenhum quadro disponível. Crie seu primeiro quadro!</p>
      )}
    </div>
  );
}

interface BoardColumnsProps {
  boardId: string;
  users: { id: string; name: string }[];
}

function BoardColumns({ boardId, users }: BoardColumnsProps) {
  const {
    columns,
    loading,
    error,
    addColumn,
    editColumn,
    archiveColumn,
  } = useColumns(boardId);

  // O refresh por coluna é feito pelo contexto de drag; aqui só usamos moveTask
  const noopRefresh = useCallback(async () => { }, []);
  const { moveTask } = useTasks(noopRefresh);

  const [isCreateModalOpen, setisCreateModalOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<ColumnType | null>(null);
  const [archiveError, setArchiveError] = useState("");
  const [archiving, setArchiving] = useState(false);

  // Organiza as colunas de acordo com suas posições.
  const orderedColumns = [...columns].sort((a, b) => a.position - b.position);

  async function handleArchiveColumn(column: ColumnType) {
    if (archiving) return;

    const confirmed = window.confirm(
      `Deseja arquivar a coluna "${column.name}"?`
    );

    if (!confirmed) return;

    setArchiveError("");
    setArchiving(true);

    try {
      await archiveColumn(column.id);
    } catch {
      setArchiveError("Não foi possível arquivar a coluna");
    } finally {
      setArchiving(false);
    }
  }

  if (loading) {
    return <p>Carregando colunas...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <TaskDragProvider moveTask={moveTask}>
      <div className="kanban-column-actions">
        <Button
          texto="+ Nova Coluna"
          aoClicar={() => setisCreateModalOpen(true)}
        />
      </div>

      <div className="kanban-board-columns">
        {archiveError && (
          <p className="text-danger text-sm mb-4" role="alert">
            {archiveError}
          </p>
        )}

        {orderedColumns.length === 0 && <p>Nenhuma coluna cadastrada.</p>}

        {orderedColumns.map((column) => (
          <Column
            key={column.id}
            column={column}
            columns={orderedColumns.map((item) => ({
              id: item.id,
              name: item.name,
            }))}
            users={users}
            onEdit={() => setEditingColumn(column)}
            onArchive={() => handleArchiveColumn(column)}
          />
        ))}
      </div>

      {isCreateModalOpen && (
        <ColumnModal
          title="Nova Coluna"
          initialName=""
          onClose={() => setisCreateModalOpen(false)}
          onSave={addColumn}
        />
      )}

      {editingColumn && (
        <ColumnModal
          title="Editar colunas"
          initialName={editingColumn.name}
          onClose={() => setEditingColumn(null)}
          onSave={(name) => editColumn(editingColumn.id, name)}
        />
      )}
    </TaskDragProvider>
  );
}