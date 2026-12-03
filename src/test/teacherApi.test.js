import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  loadTeacherData: vi.fn(),
  updateTeacherData: vi.fn(),
  getTeacherOwnerId: vi.fn(),
  requireTeacherSession: vi.fn(),
}));

vi.mock('../../api/_lib/teacher-store.js', () => ({
  loadTeacherData: mocks.loadTeacherData,
  updateTeacherData: mocks.updateTeacherData,
}));

vi.mock('../../api/_lib/teacher-auth.js', () => ({
  getTeacherOwnerId: mocks.getTeacherOwnerId,
  requireTeacherSession: mocks.requireTeacherSession,
}));

vi.mock('../../api/_lib/child-auth.js', () => ({
  validateChildId: value => /^kid\d{8}$/i.test(String(value || '')),
}));

const handler = (await import('../../api/teacher.js')).default;

const makeResponse = () => {
  const res = { statusCode: 200, body: null };
  res.status = code => {
    res.statusCode = code;
    return res;
  };
  res.json = body => {
    res.body = body;
    return res;
  };
  return res;
};

const request = body => ({ method: 'POST', body, headers: {} });

describe('teacher data API', () => {
  let data;

  beforeEach(() => {
    vi.clearAllMocks();
    data = { classes: [], assignments: [], teacher: null };
    mocks.getTeacherOwnerId.mockReturnValue('parent-owner-hash');
    mocks.requireTeacherSession.mockReturnValue({ email: 'parent@example.com' });
    mocks.loadTeacherData.mockResolvedValue(data);
    mocks.updateTeacherData.mockImplementation(async (ownerId, update) => {
      const next = structuredClone(data);
      const result = update(next);
      data = next;
      return { data, result };
    });
  });

  it('loads data and migrates legacy data under the signed parent owner', async () => {
    const res = makeResponse();
    const legacyData = { classes: [{ id: 'legacy', name: 'Old class' }], assignments: [] };
    mocks.loadTeacherData.mockResolvedValue({
      ...legacyData,
      teacher: null,
    });

    await handler(request({ action: 'load', legacyData }), res);

    expect(mocks.getTeacherOwnerId).toHaveBeenCalledWith('parent@example.com');
    expect(mocks.loadTeacherData).toHaveBeenCalledWith('parent-owner-hash', {
      ...legacyData,
      teacher: null,
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.classes).toEqual(legacyData.classes);
  });

  it('persists class roster changes and rejects submissions from unenrolled children', async () => {
    data.classes.push({ id: 'class-1', name: 'KG1', studentIds: ['kid00000001'] });
    data.assignments.push({
      id: 'assignment-1',
      classId: 'class-1',
      submissions: {},
    });

    const addStudentResponse = makeResponse();
    await handler(request({
      action: 'add_student',
      classId: 'class-1',
      studentId: 'kid00000002',
    }), addStudentResponse);
    expect(addStudentResponse.statusCode).toBe(200);
    expect(data.classes[0].studentIds).toEqual(['kid00000001', 'kid00000002']);

    const deniedResponse = makeResponse();
    await handler(request({
      action: 'submit_assignment',
      assignmentId: 'assignment-1',
      studentId: 'kid00000003',
      submission: { answer: 'one' },
    }), deniedResponse);
    expect(deniedResponse.statusCode).toBe(403);
    expect(data.assignments[0].submissions).toEqual({});
  });
});
