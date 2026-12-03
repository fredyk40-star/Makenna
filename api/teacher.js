import crypto from 'node:crypto';
import { HttpError, withErrors, json, readBody, requirePost } from './_lib/http.js';
import { getTeacherOwnerId, requireTeacherSession } from './_lib/teacher-auth.js';
import { loadTeacherData, updateTeacherData } from './_lib/teacher-store.js';
import { validateChildId } from './_lib/child-auth.js';

const ALLOWED_ACTIONS = new Set([
  'ping',
  'load',
  'create_class',
  'update_class',
  'delete_class',
  'add_student',
  'remove_student',
  'create_assignment',
  'submit_assignment',
  'grade_assignment',
  'delete_assignment',
  'update_teacher',
]);

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const requireText = (value, label, maxLength, required = true) => {
  const text = typeof value === 'string' ? value.trim() : '';
  if ((required && !text) || text.length > maxLength) {
    throw new HttpError(400, `${label} is required and must be at most ${maxLength} characters.`);
  }
  return text;
};
const requireRecord = (value, label) => {
  if (!isRecord(value)) throw new HttpError(400, `${label} must be an object.`);
  return value;
};
const requireClass = (data, classId) => {
  const item = data.classes.find(entry => entry.id === classId);
  if (!item) throw new HttpError(404, 'Class not found.');
  return item;
};
const requireAssignment = (data, assignmentId) => {
  const item = data.assignments.find(entry => entry.id === assignmentId);
  if (!item) throw new HttpError(404, 'Assignment not found.');
  return item;
};
const validateLegacyData = (value) => {
  const legacy = isRecord(value) ? value : {};
  return {
    classes: Array.isArray(legacy.classes)
      ? legacy.classes.filter(item => isRecord(item) && typeof item.id === 'string').slice(0, 1000)
      : [],
    assignments: Array.isArray(legacy.assignments)
      ? legacy.assignments.filter(item => isRecord(item) && typeof item.id === 'string').slice(0, 5000)
      : [],
    teacher: isRecord(legacy.teacher) ? legacy.teacher : null,
  };
};

const handler = async (req, res) => {
  requirePost(req, res);
  const session = requireTeacherSession(req);
  const ownerId = getTeacherOwnerId(session.email);
  const body = readBody(req);
  const action = String(body.action || '');

  if (!ALLOWED_ACTIONS.has(action)) {
    return json(res, 400, { success: false, error: 'Unknown teacher action.' });
  }

  if (action === 'ping') {
    return json(res, 200, { success: true, authorized: true });
  }

  if (action === 'load') {
    const data = await loadTeacherData(ownerId, validateLegacyData(body.legacyData));
    return json(res, 200, { success: true, data });
  }

  const { data, result } = await updateTeacherData(ownerId, (current) => {
    if (action === 'create_class') {
      const input = requireRecord(body.classData, 'Class');
      const classItem = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        studentIds: [],
        name: requireText(input.name, 'Class name', 100),
        description: requireText(input.description || '', 'Class description', 1000, false),
      };
      current.classes.push(classItem);
      return { classItem };
    }

    if (action === 'update_class') {
      const classId = requireText(body.classId, 'Class ID', 80);
      const existing = requireClass(current, classId);
      const input = requireRecord(body.classData, 'Class');
      const classItem = {
        ...existing,
        name: requireText(input.name ?? existing.name, 'Class name', 100),
        description: requireText(input.description ?? existing.description ?? '', 'Class description', 1000, false),
      };
      current.classes = current.classes.map(item => (item.id === classId ? classItem : item));
      return { classItem };
    }

    if (action === 'delete_class') {
      const classId = requireText(body.classId, 'Class ID', 80);
      requireClass(current, classId);
      current.classes = current.classes.filter(item => item.id !== classId);
      current.assignments = current.assignments.filter(item => item.classId !== classId);
      return { classId };
    }

    if (action === 'add_student' || action === 'remove_student') {
      const classId = requireText(body.classId, 'Class ID', 80);
      const studentId = requireText(body.studentId, 'Student ID', 32);
      if (!validateChildId(studentId)) throw new HttpError(400, 'Student ID is invalid.');
      const classItem = requireClass(current, classId);
      const studentIds = Array.isArray(classItem.studentIds) ? classItem.studentIds : [];
      classItem.studentIds = action === 'add_student'
        ? [...new Set([...studentIds, studentId])]
        : studentIds.filter(id => id !== studentId);
      return { classId, studentId };
    }

    if (action === 'create_assignment') {
      const input = requireRecord(body.assignmentData, 'Assignment');
      const classId = requireText(input.classId, 'Class ID', 80);
      requireClass(current, classId);
      const assignment = {
        id: crypto.randomUUID(),
        classId,
        title: requireText(input.title, 'Assignment title', 160),
        description: requireText(input.description || '', 'Assignment description', 2000, false),
        dueDate: requireText(input.dueDate || '', 'Due date', 40, false),
        subject: requireText(input.subject || '', 'Subject', 80, false),
        curriculumId: requireText(input.curriculumId || '', 'Curriculum ID', 120, false),
        path: requireText(input.path || '', 'Activity path', 500, false),
        templateId: requireText(input.templateId || '', 'Template ID', 120, false),
        createdAt: new Date().toISOString(),
        status: 'active',
        submissions: {},
      };
      current.assignments.push(assignment);
      return { assignment };
    }

    if (action === 'submit_assignment') {
      const assignmentId = requireText(body.assignmentId, 'Assignment ID', 80);
      const studentId = requireText(body.studentId, 'Student ID', 32);
      if (!validateChildId(studentId)) throw new HttpError(400, 'Student ID is invalid.');
      const assignment = requireAssignment(current, assignmentId);
      const classItem = requireClass(current, assignment.classId);
      if (!classItem.studentIds?.includes(studentId)) {
        throw new HttpError(403, 'Student is not enrolled in this class.');
      }
      const submission = requireRecord(body.submission, 'Submission');
      assignment.submissions = isRecord(assignment.submissions) ? assignment.submissions : {};
      assignment.submissions[studentId] = {
        ...submission,
        submittedAt: new Date().toISOString(),
      };
      return { assignment };
    }

    if (action === 'grade_assignment') {
      const assignmentId = requireText(body.assignmentId, 'Assignment ID', 80);
      const studentId = requireText(body.studentId, 'Student ID', 32);
      if (!validateChildId(studentId)) throw new HttpError(400, 'Student ID is invalid.');
      const assignment = requireAssignment(current, assignmentId);
      const submission = assignment.submissions?.[studentId];
      if (!submission) throw new HttpError(404, 'Student submission not found.');
      const grade = Number(body.grade);
      if (!Number.isFinite(grade) || grade < 0 || grade > 100) {
        throw new HttpError(400, 'Grade must be between 0 and 100.');
      }
      submission.grade = grade;
      submission.feedback = requireText(body.feedback || '', 'Feedback', 1000, false);
      return { assignment };
    }

    if (action === 'delete_assignment') {
      const assignmentId = requireText(body.assignmentId, 'Assignment ID', 80);
      requireAssignment(current, assignmentId);
      current.assignments = current.assignments.filter(item => item.id !== assignmentId);
      return { assignmentId };
    }

    if (action === 'update_teacher') {
      current.teacher = requireRecord(body.teacher, 'Teacher profile');
      return { teacher: current.teacher };
    }

    return null;
  });

  return json(res, 200, { success: true, action, result, data });
};

export default withErrors(handler);
