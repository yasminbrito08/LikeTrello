import { useEffect, useState } from "react";
import type { Column } from "../types/column";
import {
  getColumns,
  createColumn,
  updateColumn,
  archiveColumn as archiveColumnservice,
} from "../services/columnService";
import { showToast } from "../contexts/ToastContext";

export function useColumns(boardId: string) {
  const [columns, setColumns] = useState<Column[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Carrega as colunas ligadas ao quadro
  useEffect(() => {
    let active = true;

    async function loadColumns() {
      setLoading(true);
      setError("");
      setColumns([]);

      try {
        const data = await getColumns(boardId);

        if (active) {
          setColumns(data);
        }
      } catch {
        if (active) {
          setError("Erro ao carregar colunas");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadColumns();

    return () => {
      active = false;
    };
  }, [boardId]);

  // Atualiza a lista de colunas do quadro
  async function refreshColumns() {
    const data = await getColumns(boardId);
    setColumns(data);
  }

  // Cria uma nova coluna no quadro
  async function addColumn(name: string) {
    const position =
      columns.length === 0
        ? 0
        : Math.max(...columns.map((column) => column.position)) + 1;

    await createColumn(name, position, boardId);
    await refreshColumns();
    showToast("Coluna criada com sucesso!");
  }

  //Editar o nome de uma coluna
  async function editColumn(id: string, name: string) {
    await updateColumn(id, name);
    await refreshColumns();
    showToast("Coluna atualizada com sucesso!");
  }

  // Arquivar uma coluna
  async function archiveColumn(id: string) {
    await archiveColumnservice(id);
    await refreshColumns();
    showToast("Coluna arquivada com sucesso!");
  }

  return { columns, loading, error, refreshColumns, addColumn, editColumn, archiveColumn };
}
