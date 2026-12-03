import { withErrors, json, readBody, requirePost } from './_lib/http.js';
import { requireTeacherSession } from './_lib/teacher-auth.js';

const ALLOWED_ACTIONS = new Set([
  'ping',
  'create_class',
  'update_class',
  'delete_class',
  'add_student',
  'remove_student',
  'create_assignment',
  'submit_assignment',
  'grade_assignment',
  'delete_assignment',
]);

const handler = async (req, res) => {
  requirePost(req, res);
  const session = requireTeacherSession(req);
  const body = readBody(req);
  const action = String(body.action || '');

  if (!ALLOWED_ACTIONS.has(action)) {
    return json(res, 400, { success: false, error: 'Unknown teacher action.' });
  }

  // Server-side authorization gate: all teacher mutations must present a valid
  // teacher session token issued by /api/teacher-auth. The server validates the
  // token before acknowledging the mutation. (Data persistence remains
  // client-local for now; this endpoint is the authorization/audit boundary.)
  return json(res, 200, {
    success: true,
    authorized: true,
    action,
    childId: session.childId,
    at: new Date().toISOString(),
  });
};

export default withErrors(handler);
