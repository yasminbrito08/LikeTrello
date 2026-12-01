import { useEffect, useState } from "react";
import type { Board } from "../types/board";
import { getBoards } from "../services/boardService";

export function useBoards(projectId: string) {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Carrega os quadros ligados ao projeto
  useEffect(() => {
    let active = true;

    async function loadBoards() {
      setLoading(true);
      setError("");
      setBoards([]);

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
  }, [projectId]);

  return { boards, loading, error };
}
