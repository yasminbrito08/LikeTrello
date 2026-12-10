import { useEffect, useState } from "react";
import type { Subtask } from "../types/subtask";
import {
    getSubtasks,
    createSubtask,
    updateSubtask,
    toggleSubtask as toggleSubtaskService,
    deleteSubtask as deleteSubtaskService
} from "../services/subtaskService";
import { showToast } from "../contexts/ToastContext";

export function useSubtasks(taskId: string) {
    const [subtasks, setSubtasks] = useState<Subtask[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Carrega as subtarefas ligadas à tarefa
    useEffect(() => {
        let active = true;

        async function loadSubtasks() {
            setLoading(true);
            setError("");
            setSubtasks([]);

            try {
                const data = await getSubtasks(taskId);

                if (active) {
                    setSubtasks(Array.isArray(data) ? data : []);
                }
            } catch {
                if (active) {
                    setError("Erro ao carregar subtarefas");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadSubtasks();

        return () => {
            active = false;
        };
    }, [taskId]);

    // Atualiza a lista de subtarefas
    async function refreshSubtasks() {
        const data = await getSubtasks(taskId);
        setSubtasks(Array.isArray(data) ? data : []);
    }

    // Cria uma nova subtarefa
    async function addSubtask(description: string) {
        const position =
            subtasks.length === 0
                ? 0
                : Math.max(...subtasks.map((subtask) => subtask.position)) + 1;

        await createSubtask({
            taskId,
            description,
            position
        });

        await refreshSubtasks();
        showToast("Item do checklist adicionado!");
    }

    // Edita a descrição de uma subtarefa
    async function editSubtask(id: string, description: string) {
        await updateSubtask(id, description);
        await refreshSubtasks();
        showToast("Item do checklist atualizado!");
    }

    // Marca ou desmarca uma subtarefa como concluída
    async function toggleSubtask(id: string) {
        await toggleSubtaskService(id);
        await refreshSubtasks();
        showToast("Checklist atualizado!");
    }

    // Exclui uma subtarefa
    async function deleteSubtask(id: string) {
        await deleteSubtaskService(id);
        await refreshSubtasks();
        showToast("Item do checklist removido!");
    }

    return {
        subtasks,
        loading,
        error,
        refreshSubtasks,
        addSubtask,
        editSubtask,
        toggleSubtask,
        deleteSubtask
    };
}