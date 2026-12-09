export interface Subtask {
    id: string;
    taskId: string;
    description: string;
    position: number;
    completed: boolean;
    createdAt: string;
}

export interface CreateSubtask {
    taskId: string;
    description: string;
    position: number;
}