import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({
  authorizedFetch: vi.fn(),
  ensureSession: vi.fn(),
  getToken: vi.fn(),
}));

vi.mock('./TeacherAuthService', () => ({ default: auth }));

const { TeacherService } = await import('./TeacherService');

const response = (body, ok = true) => ({
  ok,
  json: async () => body,
});

const setActiveChild = (childId) => {
  localStorage.setItem('makenna_active_child_id', JSON.stringify(childId));
};

describe('TeacherService server persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    setActiveChild('kid00000001');
  });

  it('imports legacy browser data once and caches the server response per active child', async () => {
    const legacyClasses = [{ id: 'legacy-class', name: 'Old class' }];
    const serverData = {
      classes: [{ id: 'server-class', name: 'Current class' }],
      assignments: [],
      teacher: null,
    };
    localStorage.setItem('makenna_classes_v1', JSON.stringify(legacyClasses));
    auth.authorizedFetch.mockResolvedValue(response({ success: true, data: serverData }));

    await TeacherService.load();

    const requestBody = JSON.parse(auth.authorizedFetch.mock.calls[0][1].body);
    expect(requestBody).toMatchObject({
      action: 'load',
      legacyData: { classes: legacyClasses },
    });
    expect(TeacherService.getClasses()).toEqual(serverData.classes);
    expect(JSON.parse(localStorage.getItem('makenna_teacher_legacy_imported_v1'))).toBe(true);

    setActiveChild('kid00000002');
    expect(TeacherService.getClasses()).toEqual([]);
    await TeacherService.load();
    expect(JSON.parse(auth.authorizedFetch.mock.calls[1][1].body)).toEqual({ action: 'load' });
  });

  it('updates the offline cache only after a successful server mutation', async () => {
    const classItem = { id: 'class-from-server', name: 'KG1' };
    auth.authorizedFetch.mockResolvedValue(response({
      success: true,
      result: { classItem },
      data: { classes: [classItem], assignments: [], teacher: null },
    }));

    await expect(TeacherService.createClass({ name: 'KG1' })).resolves.toBe(classItem.id);
    expect(TeacherService.getClasses()).toEqual([classItem]);

    auth.authorizedFetch.mockResolvedValue(response({
      success: false,
      error: 'TiDB is unavailable.',
    }, false));
    await expect(TeacherService.createClass({ name: 'KG2' })).rejects.toThrow('TiDB is unavailable.');
    expect(TeacherService.getClasses()).toEqual([classItem]);
  });
});
