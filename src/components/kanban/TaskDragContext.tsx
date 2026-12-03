import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import type { task } from "../../types/task";

export type DraggingTask = {
    task: task;
    fromColumnId: string;
    fromIndex: number;
};

type ColumnDragApi = {
    refresh: () => Promise<void>;
    getTaskCount: () => number;
    removeTask: (taskId: string) => void;
    insertTask: (task: task, index: number) => void;
    reorderLocal: (taskId: string, toIndex: number) => void;
};

type MoveTaskFn = (
    id: string,
    taskGroupId: string,
    newPosition: number,
    options?: { skipRefresh?: boolean; fromTaskGroupId?: string }
) => Promise<void>;

type TaskDragContextValue = {
    dragging: DraggingTask | null;
    dropTargetColumnId: string | null;
    getDragging: () => DraggingTask | null;
    startDrag: (task: task, fromColumnId: string, fromIndex: number) => void;
    endDrag: () => void;
    setDropTargetColumnId: (columnId: string | null) => void;
    registerColumn: (columnId: string, api: ColumnDragApi) => () => void;
    handleDropOnColumn: (
        toColumnId: string,
        toIndex?: number
    ) => Promise<void>;
};

const TaskDragContext = createContext<TaskDragContextValue | null>(null);

interface TaskDragProviderProps {
    children: ReactNode;
    moveTask: MoveTaskFn;
}

export function TaskDragProvider({
    children,
    moveTask,
}: TaskDragProviderProps) {
    const [dragging, setDragging] = useState<DraggingTask | null>(null);
    const [dropTargetColumnId, setDropTargetColumnId] = useState<string | null>(
        null
    );
    const columnsRef = useRef(new Map<string, ColumnDragApi>());
    const draggingRef = useRef<DraggingTask | null>(null);
    const movingRef = useRef(false);
    const moveTaskRef = useRef(moveTask);
    moveTaskRef.current = moveTask;

    const getDragging = useCallback(() => draggingRef.current, []);

    const startDrag = useCallback(
        (taskItem: task, fromColumnId: string, fromIndex: number) => {
            const payload = { task: taskItem, fromColumnId, fromIndex };
            draggingRef.current = payload;
            requestAnimationFrame(() => {
                if (draggingRef.current?.task.id === taskItem.id) {
                    setDragging(payload);
                }
            });
        },
        []
    );

    const endDrag = useCallback(() => {
        if (movingRef.current) return;

        draggingRef.current = null;
        setDragging(null);
        setDropTargetColumnId(null);
    }, []);

    const forceEndDrag = useCallback(() => {
        movingRef.current = false;
        draggingRef.current = null;
        setDragging(null);
        setDropTargetColumnId(null);
    }, []);

    const registerColumn = useCallback(
        (columnId: string, api: ColumnDragApi) => {
            columnsRef.current.set(columnId, api);
            return () => {
                columnsRef.current.delete(columnId);
            };
        },
        []
    );

    const handleDropOnColumn = useCallback(
        async (toColumnId: string, toIndex?: number) => {
            const current = draggingRef.current;
            if (!current || movingRef.current) return;

            const { task: draggedTask, fromColumnId, fromIndex } = current;
            const fromApi = columnsRef.current.get(fromColumnId);
            const toApi = columnsRef.current.get(toColumnId);

            if (!fromApi || !toApi) return;

            const sameColumn = fromColumnId === toColumnId;
            const targetIndex =
                toIndex === undefined ? toApi.getTaskCount() : toIndex;

            const newPosition = sameColumn
                ? fromIndex < targetIndex
                    ? targetIndex - 1
                    : targetIndex
                : Math.min(targetIndex, toApi.getTaskCount());

            if (sameColumn && fromIndex === newPosition) {
                forceEndDrag();
                return;
            }

            movingRef.current = true;

            try {
                if (sameColumn) {
                    fromApi.reorderLocal(draggedTask.id, targetIndex);
                } else {
                    fromApi.removeTask(draggedTask.id);
                    toApi.insertTask(
                        {
                            ...draggedTask,
                            taskGroupId: toColumnId,
                            position: newPosition,
                        },
                        newPosition
                    );
                }

                await moveTaskRef.current(
                    draggedTask.id,
                    toColumnId,
                    newPosition,
                    {
                        skipRefresh: true,
                        fromTaskGroupId: fromColumnId,
                    }
                );

                await Promise.all(
                    sameColumn
                        ? [fromApi.refresh()]
                        : [fromApi.refresh(), toApi.refresh()]
                );
            } catch (error) {
                console.error("Erro ao mover tarefa:", error);
                await Promise.all(
                    sameColumn
                        ? [fromApi.refresh()]
                        : [fromApi.refresh(), toApi.refresh()]
                );
            } finally {
                forceEndDrag();
            }
        },
        [forceEndDrag]
    );

    const value = useMemo(
        () => ({
            dragging,
            dropTargetColumnId,
            getDragging,
            startDrag,
            endDrag,
            setDropTargetColumnId,
            registerColumn,
            handleDropOnColumn,
        }),
        [
            dragging,
            dropTargetColumnId,
            getDragging,
            startDrag,
            endDrag,
            registerColumn,
            handleDropOnColumn,
        ]
    );

    return (
        <TaskDragContext.Provider value={value}>
            {children}
        </TaskDragContext.Provider>
    );
}

export function useTaskDrag() {
    const context = useContext(TaskDragContext);
    if (!context) {
        throw new Error("useTaskDrag deve ser usado dentro de TaskDragProvider");
    }
    return context;
}
