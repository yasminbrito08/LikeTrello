import { useState, type FormEvent } from "react";
import { useSubtasks } from "../../hooks/useSubtasks";
import "./Checklist.css";

interface ChecklistProps {
    taskId: string;
    isView: boolean;
}

export default function Checklist({ taskId, isView }: ChecklistProps) {
    const {
        subtasks,
        loading,
        error,
        addSubtask,
        editSubtask,
        toggleSubtask,
        deleteSubtask
    } = useSubtasks(taskId);

    const [description, setDescription] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingDescription, setEditingDescription] = useState("");
    const [operationError, setOperationError] = useState("");
    const [saving, setSaving] = useState(false);

    // Calcula o progresso da checklist
    const completed = subtasks.filter(subtask => subtask.completed).length;

    const progress = subtasks.length === 0
        ? 0
        : Math.round((completed / subtasks.length) * 100);

    // Organiza as subtarefas pela posição
    const sortedSubtasks = [...subtasks].sort(
        (a, b) => a.position - b.position
    );

    // Adiciona uma subtarefa
    async function handleAdd(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving || isView) return;

        if (!description.trim()) {
            setOperationError("A descrição é obrigatória.");
            return;
        }

        setSaving(true);
        setOperationError("");

        try {
            await addSubtask(description.trim());
            setDescription("");
        } catch {
            setOperationError("Não foi possível adicionar a subtarefa.");
        } finally {
            setSaving(false);
        }
    }

    // Edita uma subtarefa
    async function handleEdit(id: string) {
        if (saving || isView) return;

        if (!editingDescription.trim()) {
            setOperationError("A descrição é obrigatória.");
            return;
        }

        setSaving(true);
        setOperationError("");

        try {
            await editSubtask(id, editingDescription.trim());
            setEditingId(null);
            setEditingDescription("");
        } catch {
            setOperationError("Não foi possível editar a subtarefa.");
        } finally {
            setSaving(false);
        }
    }

    // Marca ou desmarca uma subtarefa
    async function handleToggle(id: string) {
        if (saving) return;

        setSaving(true);
        setOperationError("");

        try {
            await toggleSubtask(id);
        } catch {
            setOperationError("Não foi possível alterar a subtarefa.");
        } finally {
            setSaving(false);
        }
    }

    // Exclui uma subtarefa
    async function handleDelete(id: string) {
        if (saving || isView) return;

        setSaving(true);
        setOperationError("");

        try {
            await deleteSubtask(id);

            if (editingId === id) {
                setEditingId(null);
                setEditingDescription("");
            }
        } catch {
            setOperationError("Não foi possível excluir a subtarefa.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="checklist">
            <h3 className="checklist__titulo">Checklist</h3>

            {loading ? (
                <p>Carregando subtarefas...</p>
            ) : error ? (
                <p className="checklist__erro" role="alert">
                    {error}
                </p>
            ) : (
                <>
                    {/* Progresso da checklist */}
                    <div className="checklist__progresso">
                        <span>{progress}%</span>

                        <progress
                            value={progress}
                            max={100}
                            aria-label="Progresso da checklist"
                        />
                    </div>

                    <span className="checklist__contador">
                        {completed} de {subtasks.length} concluídas
                    </span>

                    {/* Lista de subtarefas */}
                    {subtasks.length === 0 && (
                        <p className="checklist__vazio">
                            Nenhuma subtarefa cadastrada.
                        </p>
                    )}

                    <div className="checklist__lista">
                        {sortedSubtasks.map(subtask => (
                            <div
                                key={subtask.id}
                                className="checklist__item"
                            >
                                <input
                                    type="checkbox"
                                    checked={subtask.completed}
                                    disabled={saving}
                                    aria-label={subtask.description}
                                    onChange={() => handleToggle(subtask.id)}
                                />

                                {!isView && editingId === subtask.id ? (
                                    <>
                                        <input
                                            type="text"
                                            className="checklist__input"
                                            aria-label="Editar descrição"
                                            value={editingDescription}
                                            disabled={saving}
                                            onChange={event => {
                                                setEditingDescription(
                                                    event.target.value
                                                );
                                                setOperationError("");
                                            }}
                                        />

                                        <button
                                            type="button"
                                            disabled={saving}
                                            onClick={() => handleEdit(subtask.id)}
                                        >
                                            Salvar
                                        </button>

                                        <button
                                            type="button"
                                            disabled={saving}
                                            onClick={() => {
                                                setEditingId(null);
                                                setEditingDescription("");
                                                setOperationError("");
                                            }}
                                        >
                                            Cancelar
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <span
                                            className={
                                                subtask.completed
                                                    ? "checklist__texto checklist__texto--concluido"
                                                    : "checklist__texto"
                                            }
                                        >
                                            {subtask.description}
                                        </span>

                                        {!isView && (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={saving}
                                                    onClick={() => {
                                                        setEditingId(subtask.id);
                                                        setEditingDescription(
                                                            subtask.description
                                                        );
                                                        setOperationError("");
                                                    }}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={saving}
                                                    onClick={() =>
                                                        handleDelete(subtask.id)
                                                    }
                                                >
                                                    Excluir
                                                </button>
                                            </>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Formulário de nova subtarefa */}
                    {!isView && (
                        <form
                            className="checklist__formulario"
                            onSubmit={handleAdd}
                        >
                            <input
                                type="text"
                                className="checklist__input"
                                aria-label="Nova subtarefa"
                                placeholder="Digite uma nova subtarefa"
                                value={description}
                                disabled={saving}
                                onChange={event => {
                                    setDescription(event.target.value);
                                    setOperationError("");
                                }}
                            />

                            <button type="submit" disabled={saving}>
                                Adicionar
                            </button>
                        </form>
                    )}

                    {/* Mensagem de erro */}
                    {operationError && (
                        <p className="checklist__erro" role="alert">
                            {operationError}
                        </p>
                    )}
                </>
            )}
        </section>
    );
}