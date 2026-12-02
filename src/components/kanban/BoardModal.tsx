import { useState, type FormEvent } from "react";
import Modal from "../ui/modal/Modal";
import Input from "../ui/input/Input";
import Button from "../ui/button/Button";

interface BoardModalProps {
    title?: string;
    initialName?: string;
    onClose: () => void;
    onSave: (name: string) => Promise<void>;
}

export default function BoardModal({ title = "Novo Quadro", initialName = "", onClose, onSave }:BoardModalProps) {
    const [name, setName] = useState(initialName);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    // Valida o nome e solicita o salvamento do quadro.
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) return;

        const trimmedName = name.trim();

        // Verifica se o nome foi preenchido.
        if (!trimmedName) {
            setError("Campo obrigatório.");
            return;
        }

        // O backend permite nomes entre 3 e 30 caracteres.
        if (trimmedName.length < 3 || trimmedName.length > 30) {
            setError("O nome deve ter entre 3 e 30 caracteres.");
            return;
        }

        setError("");
        setSaving(true);

        try {
            await onSave(trimmedName);
            onClose();
        } catch {
            setError("Não foi possível salvar o quadro.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <Modal
            aberto={true}
            titulo={title}
            aoFechar={() => {
                if (!saving) onClose();
            }}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                    id="board-name"
                    rotulo="Nome do quadro"
                    tipo="text"
                    valor={name}
                    placeholder="Digite o nome do quadro"
                    aoAlterar={(event) => {
                        setName(event.target.value);
                        setError("");
                    }}
                    erro={error}
                    desabilitado={saving}
                />

                <div className="flex justify-end gap-2">
                    <Button
                        texto="Cancelar"
                        tipo="button"
                        aoClicar={onClose}
                        desabilitado={saving}
                    />

                    <Button
                        texto="Salvar"
                        tipo="submit"
                        desabilitado={saving}
                    />
                </div>
            </form>
        </Modal>
    );
}