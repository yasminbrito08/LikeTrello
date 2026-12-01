import type { task } from "./task";

export interface Column {
    id: string;
    name: string;
    position: number;
    boardId: string;
    tasks: task[];
}