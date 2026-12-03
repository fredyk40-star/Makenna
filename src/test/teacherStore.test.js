import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  configured: true,
  rows: new Map(),
  connection: null,
}));

vi.mock('../../api/_lib/tidb-client.js', () => ({
  isTiDBConfigured: () => state.configured,
  withTiDBConnection: async work => work(state.connection),
}));

const { loadTeacherData, updateTeacherData } = await import('../../api/_lib/teacher-store.js');

describe('TiDB teacher data store', () => {
  beforeEach(() => {
    state.configured = true;
    state.rows = new Map();
    state.connection = {
      query: vi.fn(async (sql, params) => {
        if (sql.includes('INSERT IGNORE INTO teacher_data')) {
          const [ownerId, classes, assignments, teacher] = params;
          if (!state.rows.has(ownerId)) {
            state.rows.set(ownerId, {
              classes,
              assignments,
              teacher_profile: teacher,
            });
          }
          return [{ affectedRows: 1 }];
        }
        if (sql.includes('SELECT classes, assignments, teacher_profile')) {
          const row = state.rows.get(params[0]);
          return [[row ? structuredClone(row) : undefined].filter(Boolean)];
        }
        if (sql.includes('UPDATE teacher_data')) {
          const [classes, assignments, teacher, ownerId] = params;
          state.rows.set(ownerId, { classes, assignments, teacher_profile: teacher });
          return [{ affectedRows: 1 }];
        }
        throw new Error(`Unexpected SQL in teacher store test: ${sql}`);
      }),
    };
  });

  it('imports legacy records once and keeps owners isolated', async () => {
    const firstOwnerLegacy = {
      classes: [{ id: 'class-one', name: 'Family A' }],
      assignments: [],
    };
    const secondOwnerLegacy = {
      classes: [{ id: 'class-two', name: 'Family B' }],
      assignments: [],
    };

    await expect(loadTeacherData('owner-one', firstOwnerLegacy)).resolves.toMatchObject({
      classes: firstOwnerLegacy.classes,
    });
    await expect(loadTeacherData('owner-one', secondOwnerLegacy)).resolves.toMatchObject({
      classes: firstOwnerLegacy.classes,
    });
    await expect(loadTeacherData('owner-two', secondOwnerLegacy)).resolves.toMatchObject({
      classes: secondOwnerLegacy.classes,
    });
  });

  it('persists mutations transactionally and rejects missing TiDB configuration', async () => {
    await loadTeacherData('owner-one');
    const updated = await updateTeacherData('owner-one', (data) => {
      data.classes.push({ id: 'new-class', name: 'KG1' });
      return 'created';
    });
    expect(updated.result).toBe('created');
    expect(updated.data.classes).toEqual([{ id: 'new-class', name: 'KG1' }]);

    state.configured = false;
    await expect(loadTeacherData('owner-one')).rejects.toMatchObject({ status: 503 });
  });
});
