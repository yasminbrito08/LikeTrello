import { useEffect, useState } from "react";
import "./ProjectMembers.css";

import {
  getProjectMembers,
  addProjectMember,
  removeProjectMember,
  updateProjectMemberRole,
  type ProjectMember,
} from "../../services/projectMemberService";

import {
  searchUsers,
  type UserSummary,
} from "../../services/userSearchService";
import { showToast } from "../../contexts/ToastContext";

interface ProjectMembersProps {
  projectId: string;
}

function ProjectMembers({ projectId }: ProjectMembersProps) {
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Busca os participantes cadastrados no projeto
  async function loadMembers() {
    try {
      setLoading(true);
      setError("");

      const data = await getProjectMembers(projectId);
      setMembers(data);
    } catch {
      setError("Não foi possível carregar os participantes.");
    } finally {
      setLoading(false);
    }
  }

  // Carrega os participantes quando o projeto é aberto
  useEffect(() => {
    loadMembers();
  }, [projectId]);

  // Pesquisa usuários automaticamente enquanto o nome é digitado
  useEffect(() => {
    if (!showSearch || !search.trim()) {
      setUsers([]);
      setSearching(false);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setSearching(true);
        setError("");
        setMessage("");

        const results = await searchUsers(search.trim());

        // Mostra somente usuários ativos que ainda não estão no projeto
        setUsers(
          results.filter(
            (user) =>
              user.isActive &&
              !members.some((member) => member.userId === user.id),
          ),
        );
      } catch {
        setError("Não foi possível pesquisar usuários.");
        setUsers([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    // Aguarda um pouco antes de pesquisar, evitando uma requisição por letra
    return () => clearTimeout(timeout);
  }, [search, showSearch, members]);

  // Adiciona um usuário ao projeto como membro
  async function handleAddMember(user: UserSummary) {
    try {
      setError("");
      setMessage("");

      await addProjectMember(projectId, {
        userId: user.id,
        role: "MEMBER",
      });

      showToast(`${user.username} foi adicionado ao projeto.`);
      setUsers((current) => current.filter((item) => item.id !== user.id));

      await loadMembers();
    } catch {
      setError("Não foi possível adicionar esse participante.");
      showToast("Não foi possível adicionar esse participante.", "error");
    }
  }

  // Altera a função de um participante
  async function handleUpdateRole(member: ProjectMember, role: string) {
    try {
      setError("");
      setMessage("");

      await updateProjectMemberRole(projectId, member.userId, role);

      showToast(`Função de ${member.username} atualizada.`);
      setOpenMenu(null);

      await loadMembers();
    } catch {
      setError("Não foi possível alterar a função desse participante.");
      showToast("Não foi possível alterar a função desse participante.", "error");
    }
  }

  // Remove um participante depois da confirmação
  async function handleRemoveMember(member: ProjectMember) {
    const confirmar = window.confirm(
      `Deseja realmente remover ${member.username} do projeto?`,
    );

    if (!confirmar) return;

    try {
      setError("");
      setMessage("");

      await removeProjectMember(projectId, member.userId);

      showToast(`${member.username} foi removido do projeto.`);
      setOpenMenu(null);

      await loadMembers();
    } catch {
      setError("Não foi possível remover esse participante.");
      showToast("Não foi possível remover esse participante.", "error");
    }
  }

  // Traduz a função do participante para exibição
  function getRoleName(role: string) {
    const roles: Record<string, string> = {
      OWNER: "Proprietário",
      ADMIN: "Administrador",
      MEMBER: "Membro",
      VIEWER: "Visualizador",
    };

    return roles[role] ?? role;
  }

  if (loading) {
    return (
      <p className="membros__carregando">
        Carregando participantes...
      </p>
    );
  }

  return (
    <section className="membros">
      <header className="membros__cabecalho">
        <h2 className="membros__titulo">Membros do projeto</h2>

        <button
          type="button"
          className="membros__botao-adicionar"
          onClick={() => {
            setShowSearch(!showSearch);
            setSearch("");
            setUsers([]);
            setError("");
            setMessage("");
          }}
        >
          <span>+</span>
          Adicionar Membro
        </button>
      </header>

      {/* Campo de pesquisa automática de usuários */}
      {showSearch && (
        <div className="membros__pesquisa">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar por nome ou e-mail"
          />

          {searching && <p>Pesquisando...</p>}

          {!searching && search.trim() && users.length > 0 && (
            <div className="membros__resultados">
              <h3>Usuários encontrados</h3>

              {users.map((user) => (
                <div className="membros__resultado" key={user.id}>
                  <div className="membros__resultado-info">
                    <strong>{user.username}</strong>
                    <span>{user.email}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddMember(user)}
                  >
                    Adicionar
                  </button>
                </div>
              ))}
            </div>
          )}

          {!searching &&
            search.trim() &&
            users.length === 0 &&
            !error &&
            !message && (
              <p className="membros__sem-resultados">
                Nenhum usuário disponível encontrado.
              </p>
            )}
        </div>
      )}

      {error && (
        <p className="membros__erro" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="membros__sucesso" role="status">
          {message}
        </p>
      )}

      {/* Lista dos participantes do projeto */}
      <div className="membros__lista">
        {members.length === 0 ? (
          <p className="membros__vazio">
            Nenhum participante encontrado.
          </p>
        ) : (
          members.map((member) => (
            <article className="membros__item" key={member.userId}>
              <div className="membros__avatar">
                {member.username.slice(0, 2).toUpperCase()}
              </div>

              <div className="membros__informacoes">
                <strong>{member.username}</strong>
                <span>{member.email}</span>
              </div>

              <span
                className={`membros__funcao membros__funcao--${member.role.toLowerCase()}`}
              >
                {getRoleName(member.role)}
              </span>

              {/* O proprietário não pode ser alterado ou removido aqui */}
              {member.role !== "OWNER" && (
                <div className="membros__acoes">
                  <button
                    type="button"
                    className="membros__botao-menu"
                    aria-label={`Ações para ${member.username}`}
                    aria-expanded={openMenu === member.userId}
                    onClick={() =>
                      setOpenMenu(
                        openMenu === member.userId ? null : member.userId,
                      )
                    }
                  >
                    ⋮
                  </button>

                  {openMenu === member.userId && (
                    <div className="membros__menu">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRole(member, "MEMBER")
                        }
                      >
                        Tornar membro
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRole(member, "ADMIN")
                        }
                      >
                        Tornar administrador
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRole(member, "VIEWER")
                        }
                      >
                        Tornar visualizador
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member)}
                      >
                        Remover do projeto
                      </button>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default ProjectMembers;