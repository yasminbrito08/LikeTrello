import { useState, type FormEvent } from "react";
import Modal from "../ui/modal/Modal";
import Input from "../ui/input/Input";
import Button from "../ui/button/Button";
import type { task } from "../../types/task";
import "./TaskModal.css";
import Icon from "../ui/icon/icon";
import pencilIcon from "../../Icons/pencil";
import Checklist from "./Checklist";

// dados dos responsáveis disponíveis
interface TaskUser {
    id: string;
    name: string;
}

// dados preenchidos no formulário
export interface TaskFormData {
    title: string;
    description: string | null;
    priority: string;
    assigneeId: string;
    dueDate: string | null;
}

// propriedades recebidas pelo modal
interface TaskModalProps {
    mode: "create" | "edit" | "view";
    task?: task;
    users: TaskUser[];
    onClose: () => void;
    onSave: (data: TaskFormData) => Promise<void>;
    onEdit?: () => void;
}

export default function TaskModal({
    mode,
    task,
    users,
    onClose,
    onSave,
    onEdit
}: TaskModalProps) {

    // campos da tarefa
    const [title, setTitle] = useState(task?.title ?? "");
    const [description, setDescription] = useState(task?.description ?? "");
    const [priority, setPriority] = useState(task?.priority ?? "MEDIUM");
    const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? "");
    const [dueDate, setDueDate] = useState(task?.dueDate?.slice(0, 10) ?? "");

    // controle do formulário
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    // se o modal está no modo de visualização
    const isView = mode === "view";

    // título do modal
    const modalTitle =
        mode === "create"
            ? "Criar tarefa"
            : mode === "edit"
                ? "Editar tarefa"
                : task?.title ?? "Detalhes da tarefa";

    // valida e encaminha os dados da tarefa
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving || isView) return;

        const trimmedTitle = title.trim();

        // valida o título da tarefa
        if (!trimmedTitle) {
            setError("O título é obrigatório.");
            return;
        }

        setError("");
        setSaving(true);

        try {
            await onSave({
                title: trimmedTitle,
                description: description.trim() || null,
                priority: priority,
                assigneeId: assigneeId,
                dueDate: dueDate || null
            });

            onClose();
        } catch {
            setError("Não foi possível salvar a tarefa.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal
            aberto={true}
            titulo={modalTitle}
            aoFechar={() => {
                if (!saving) onClose();
            }}
        >
            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
            >

                {/* título da tarefa */}
                {!isView && (
                    <Input
                        id="task-title"
                        rotulo="Título"
                        tipo="text"
                        valor={title}
                        placeholder="Digite o título da tarefa"
                        aoAlterar={event => {
                            setTitle(event.target.value);
                            setError("");
                        }}
                        desabilitado={saving}
                    />
                )}

                {/* descrição da tarefa */}
                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="task-description"
                        className="text-sm font-semibold text-secondary"
                    >
                        Descrição
                    </label>

                    <textarea
                        id="task-description"
                        value={description}
                        placeholder="Digite a descrição da tarefa"
                        onChange={event => setDescription(event.target.value)}
                        disabled={saving || isView}
                        rows={4}
                        className="task-modal__campo"
                    />
                </div>

                <div className="task-modal__campos">
                    {/* prioridade */}
                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="task-priority"
                            className="text-sm font-semibold text-secondary"
                        >
                            Prioridade
                        </label>

                        <select
                            id="task-priority"
                            value={priority}
                            onChange={event => setPriority(event.target.value)}
                            disabled={saving || isView}
                            className={`task-modal__campo task-modal__prioridade--${priority.toLowerCase()}`}
                        >
                            <option value="LOW">Baixa</option>
                            <option value="MEDIUM">Média</option>
                            <option value="HIGH">Alta</option>
                        </select>
                    </div>

                    {/* responsável */}
                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="task-assignee"
                            className="text-sm font-semibold text-secondary"
                        >
                            Responsável
                        </label>

                        <select
                            id="task-assignee"
                            value={assigneeId}
                            onChange={event => setAssigneeId(event.target.value)}
                            disabled={saving || isView}
                            className="task-modal__campo"
                        >
                            <option value="">Sem responsável</option>

                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* prazo */}
                    <Input
                        id="task-due-date"
                        rotulo="Prazo"
                        tipo="date"
                        valor={dueDate}
                        aoAlterar={event => setDueDate(event.target.value)}
                        desabilitado={saving || isView}
                    />
                </div>

                {/* mensagem de erro */}
                {error && (
                    <span className="text-danger text-sm" role="alert">
                        {error}
                    </span>
                )}

                {/* botões do modal */}
                <div className="flex justify-end gap-2">

                    {isView && onEdit && (
                        <button
                            type="button"
                            className="task-modal__editar"
                            onClick={onEdit}
                            title="Editar tarefa"
                            aria-label="Editar tarefa"
                        >
                            <Icon path={pencilIcon} size={18} />
                        </button>
                    )}
                    
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="task-modal__cancelar"
                    >
                        {isView ? "Fechar" : "Cancelar"}
                    </button>

                    {!isView && (
                        <Button
                            texto={
                                saving
                                    ? "Salvando..."
                                    : mode === "create"
                                        ? "Criar tarefa"
                                        : "Salvar alterações"
                            }
                            tipo="submit"
                            desabilitado={saving}
                        />
                    )}
                </div>
            </form>
            
            {/* Checklist da tarefa */}
            {mode !== "create" && task && (
                <Checklist
                    key={task.id}
                    taskId={task.id}
                    isView={isView}
                />
            )}
            
        </Modal>
    );
}