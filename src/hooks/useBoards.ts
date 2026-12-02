import { useEffect, useState } from "react";
import type { Board } from "../types/board";
import { getBoards } from "../services/boardService";

export function useBoards(projectId: string) {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Controla quando a lista de quadros precisa ser atualizada
  const [refresh, setRefresh] = useState(0);

  // Carrega os quadros ligados ao projeto
  useEffect(() => {
    let active = true;

    async function loadBoards() {
      setLoading(true);
      setError("");

      try {
        const data = await getBoards(projectId);

        if (active) {
          setBoards(data);
        }
      } catch {
        if (active) {
          setError("Erro ao carregar os quadros.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBoards();

    return () => {
      active = false;
    };
  }, [projectId, refresh]);

  // Solicita uma nova busca dos quadros
  function refreshBoards() {
    setRefresh((previous) => previous + 1);
  }

  return { boards, loading, error, refreshBoards };
}