import { withErrors, json, readBody, requirePost } from './_lib/http.js';
import { issueTeacherSessionFromChildToken } from './_lib/teacher-auth.js';

const handler = async (req, res) => {
  requirePost(req, res);
  const body = readBody(req);
  const action = String(body.action || 'session');

  if (action === 'session') {
    const childToken = String(body.childToken || body.token || '').trim();
    const session = issueTeacherSessionFromChildToken(childToken);
    return json(res, 200, { success: true, ...session });
  }

  return json(res, 400, { success: false, error: 'Unknown action.' });
};

export default withErrors(handler);
