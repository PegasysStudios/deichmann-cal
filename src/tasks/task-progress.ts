import { members, type MemberId } from '@/calendar/mock-data';
import { mockCompletions, tasks, type Task } from '@/tasks/mock-tasks';

export type TaskCompletions = Readonly<Partial<Record<string, readonly string[]>>>;

const tasksById = new Map(tasks.map((task) => [task.id, task]));

function isScheduled(task: Task, day: string) {
  return task.schedule.repeat === 'daily' || task.schedule.date === day;
}

export function tasksOn(day: string) {
  return tasks.filter((task) => isScheduled(task, day));
}

export function toggleTask(completions: TaskCompletions, day: string, id: string): TaskCompletions {
  const task = tasksById.get(id);
  if (!task || !isScheduled(task, day)) return completions;
  const completed = completions[day] ?? [];
  const next = completed.includes(id) ? completed.filter((value) => value !== id) : [...completed, id];
  return { ...completions, [day]: next };
}

export function starBalances(completions: TaskCompletions) {
  const balances = Object.fromEntries(Object.entries(members).map(([id, member]) => [id, member.stars])) as Record<MemberId, number>;
  for (const [day, completed] of Object.entries(completions)) {
    for (const id of new Set(completed)) {
      const task = tasksById.get(id);
      if (task?.kind === 'rewarded' && isScheduled(task, day)) balances[task.member] += task.stars;
    }
  }
  return balances;
}

export function taskCounts(scheduled: readonly Task[], completed: ReadonlySet<string>) {
  const counts = new Map<MemberId, { done: number; total: number }>();
  for (const task of scheduled) {
    const count = counts.get(task.member) ?? { done: 0, total: 0 };
    count.total++;
    if (completed.has(task.id)) count.done++;
    counts.set(task.member, count);
  }
  return counts;
}

export function readTaskCompletions(saved: unknown): TaskCompletions {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return mockCompletions;
  const result: Record<string, string[]> = {};
  for (const [day, completed] of Object.entries(saved)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(completed)) continue;
    result[day] = [...new Set(completed.filter((id): id is string => {
      const task = typeof id === 'string' ? tasksById.get(id) : undefined;
      return task !== undefined && isScheduled(task, day);
    }))];
  }
  return result;
}
