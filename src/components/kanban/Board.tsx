import { useState } from "react";
import { useBoards } from "../../hooks/useBoards";
import { useColumns } from "../../hooks/useColumns";
import Column from "./Column";
import "./Board.css";
import ColumnModal from "./ColumnModal";
import Button from "../ui/button/Button";
import type { Column as ColumnType } from "../../types/column";

interface boardProps {
  projectId: string;
}

export default function Board({ projectId }: boardProps) {
  const { boards, loading, error } = useBoards(projectId);
  const [selectedBoardId, setSelectedBoardId] = useState("");

  // Filtrar os quadros ativos
  const activeBoards = boards.filter((board) => !board.isArchived);

  // Selecionar o primeiro quadro se não houver nenhum selecionado
  const selectedBoard =
    activeBoards.find((board) => board.id === selectedBoardId) ??
    activeBoards[0];

  if (loading) {
    return <p>Carregando quadros...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!selectedBoard) {
    return <p>Nenhum quadro disponível.</p>;
  }

  return (
    <div className="kanban-board">
      <div className="kanban-board-header">
        <select
          value={selectedBoard.id}
          onChange={(event) => setSelectedBoardId(event.target.value)}
        >
          {activeBoards.map((board) => (
            <option key={board.id} value={board.id}>
              {board.name}
            </option>
          ))}
        </select>
      </div>

      <BoardColumns key={selectedBoard.id} boardId={selectedBoard.id} />
    </div>
  );
}

interface BoardColumnsProps {
  boardId: string;
}

function BoardColumns({ boardId }: BoardColumnsProps) {
  const { columns, loading, error, addColumn, editColumn, archiveColumn } = useColumns(boardId);
  const [isCreateModalOpen, setisCreateModalOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<ColumnType | null>(null);
  const [archiveError, setArchiveError] = useState("");
  const [archiving, setArchiving] = useState(false);

  // Organiza as colunas de acordo com suas posições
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
    <>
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
          <Column key={column.id} column={column} onEdit={() => setEditingColumn(column)} onArchive={() => handleArchiveColumn(column)} />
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
            onSave={name => editColumn(editingColumn.id, name)
            }
        />
      )}
    </>
  );
}
