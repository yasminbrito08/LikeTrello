# LikeTrello — Gerenciador de Projetos Kanban

## 1. Sobre o projeto

O LikeTrello é uma aplicação web para gerenciamento e organização de projetos utilizando a metodologia Kanban.

O sistema foi desenvolvido como projeto acadêmico do curso de Análise e Desenvolvimento de Sistemas (ADS), com o objetivo de aplicar conhecimentos de desenvolvimento frontend, backend, integração com API REST, gerenciamento de estado e construção de interfaces interativas.

A aplicação permite organizar projetos em quadros, dividir atividades em colunas e gerenciar tarefas por meio de cards.

## 2. Funcionalidades

- Cadastro e login de usuários.
- Visualização e edição do perfil.
- Dashboard com resumo dos projetos.
- Criação, visualização e edição de projetos.
- Gerenciamento de participantes dos projetos.
- Criação e gerenciamento de quadros.
- Criação, edição e arquivamento de colunas.
- Criação, edição e arquivamento de tarefas.
- Restauração de tarefas arquivadas.
- Definição de prioridade e prazo das tarefas.
- Atribuição de responsáveis.
- Movimentação e reordenação de tarefas.
- Detalhamento de tarefas e checklist/subtarefas.

## 3. Tecnologias utilizadas

### Frontend
- React
- TypeScript
- Vite
- React Router
- Zustand
- Axios
- CSS

### Backend
- Java
- Spring Boot
- Gradle
- PostgreSQL

## 4. Organização do projeto

O projeto está dividido em duas aplicações:

- **Frontend:** interface do usuário, navegação, componentes e comunicação com a API.
- **Backend:** API REST responsável pelas operações e persistência dos dados.

## 5. Pré-requisitos

Para executar o projeto, é necessário ter instalado:

- Node.js (versão 20 ou superior).
- npm.
- Java (versão compatível com o backend).
- PostgreSQL.
- Git.

## 6. Como executar o frontend

Clone o repositório do frontend e acesse a pasta:

```bash
git clone https://github.com/yasminbrito08/LikeTrello
cd liketrello
```

Instale as dependências:

```bash
npm install
```

Execute a aplicação:

```bash
npm run dev
```

O Vite disponibiliza a aplicação em:

```text
http://localhost:5174
```

Para verificar se o projeto compila:

```bash
npm run build
```

## 7. Como executar o backend

Clone o repositório do backend e acesse sua pasta.

Configure o banco de dados PostgreSQL e as variáveis de ambiente exigidas pelo projeto.

No Linux, execute:

```bash
./gradlew bootRun
```

No Windows, execute:

```bash
gradlew.bat bootRun
```

O backend utiliza a porta 8080, conforme a configuração de desenvolvimento.

A documentação da API pode ser consultada, quando habilitada, em:

```text
http://localhost:8080/swagger-ui/index.html
```

## 8. Banco de dados

O backend utiliza PostgreSQL para persistência dos dados.

Antes de iniciar o servidor, é necessário:

1. Instalar e iniciar o PostgreSQL.
2. Criar o banco de dados configurado pelo backend.
3. Configurar usuário, senha, endereço e porta de conexão.
4. Conferir as configurações no arquivo de ambiente ou de aplicação do backend.

Os valores de conexão devem corresponder à configuração utilizada pela equipe.

## 9. Execução da aplicação

Para utilizar o sistema:

1. Inicie o banco de dados.
2. Inicie o backend.
3. Inicie o frontend.
4. Acesse a aplicação pelo navegador.
5. Entre no sistema e navegue pelas funcionalidades disponíveis.

## 10. Equipe

Projeto desenvolvido em equipe por estudantes do curso de Análise e Desenvolvimento de Sistemas.

- Nicole
- Yasmin
- Carlos Samuel
- Isabeli

## 11. Considerações finais

O LikeTrello foi desenvolvido de forma incremental, organizado em seis sprints. Durante o desenvolvimento, foram trabalhados conceitos de componentização, integração entre frontend e backend, gerenciamento de estado, operações CRUD e organização de atividades utilizando Kanban.
