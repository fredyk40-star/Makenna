import { HttpError } from './http.js';
import { isTiDBConfigured, withTiDBConnection } from './tidb-client.js';

const EMPTY_DATA = {
  classes: [],
  assignments: [],
  teacher: null,
};

const parseJson = (value, fallback) => {
  if (value && typeof value === 'object') return value;
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const normalizeData = (value = {}) => ({
  classes: Array.isArray(value.classes) ? value.classes : [],
  assignments: Array.isArray(value.assignments) ? value.assignments : [],
  teacher: value.teacher && typeof value.teacher === 'object' && !Array.isArray(value.teacher)
    ? value.teacher
    : null,
});

const ensureConfigured = () => {
  if (!isTiDBConfigured()) {
    throw new HttpError(503, 'Teacher data requires server-side TiDB configuration.');
  }
};

const ensureOwnerRow = async (connection, ownerId, initialData) => {
  await connection.query(
    `INSERT IGNORE INTO teacher_data
      (owner_id, classes, assignments, teacher_profile, updated_at)
     VALUES (?, ?, ?, ?, UTC_TIMESTAMP(6))`,
    [
      ownerId,
      JSON.stringify(initialData.classes),
      JSON.stringify(initialData.assignments),
      initialData.teacher === null ? null : JSON.stringify(initialData.teacher),
    ],
  );
};

const readOwnerRow = async (connection, ownerId) => {
  const [rows] = await connection.query(
    'SELECT classes, assignments, teacher_profile FROM teacher_data WHERE owner_id = ? FOR UPDATE',
    [ownerId],
  );
  const row = rows?.[0];
  if (!row) throw new Error('Teacher data row could not be initialized.');
  return normalizeData({
    classes: parseJson(row.classes, []),
    assignments: parseJson(row.assignments, []),
    teacher: parseJson(row.teacher_profile, null),
  });
};

const saveOwnerRow = async (connection, ownerId, data) => {
  await connection.query(
    `UPDATE teacher_data
     SET classes = ?, assignments = ?, teacher_profile = ?, updated_at = UTC_TIMESTAMP(6)
     WHERE owner_id = ?`,
    [
      JSON.stringify(data.classes),
      JSON.stringify(data.assignments),
      data.teacher === null ? null : JSON.stringify(data.teacher),
      ownerId,
    ],
  );
};

export async function loadTeacherData(ownerId, legacyData = EMPTY_DATA) {
  ensureConfigured();
  const initialData = normalizeData(legacyData);
  return withTiDBConnection(async (connection) => {
    await ensureOwnerRow(connection, ownerId, initialData);
    return readOwnerRow(connection, ownerId);
  });
}

export async function updateTeacherData(ownerId, update) {
  ensureConfigured();
  return withTiDBConnection(async (connection) => {
    await ensureOwnerRow(connection, ownerId, EMPTY_DATA);
    const data = await readOwnerRow(connection, ownerId);
    const result = update(data);
    await saveOwnerRow(connection, ownerId, data);
    return { data, result };
  });
}
