export interface task {
    id: string;
    taskGroupId: string;
    creatorId: string;
    assigneeId: string | null;
    title: string;
    description: string | null;
    priority: string;
    position: number;
    dueDate: string | null;
    isArchived: boolean;
}