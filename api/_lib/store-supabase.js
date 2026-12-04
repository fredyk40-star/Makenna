import { getServerClient } from './supabase-server.js';

/**
 * Semantic store implementation backed by the existing server-only Supabase
 * client. A client may be injected for tests; request handlers use getStore().
 */
function unwrap(result) {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

export function createSupabaseStore(client = null) {
  const activeClient = () => client || getServerClient();

  return {
    kind: 'supabase',
    isConfigured: () => !!activeClient(),
    describeConfig: () => 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set on the server',

    // Accounts
    findAccount: async (childId) => unwrap(await activeClient()
      .from('child_accounts')
      .select('*')
      .eq('child_id', childId)
      .maybeSingle()),
    insertAccount: async (row) => unwrap(await activeClient()
      .from('child_accounts')
      .insert(row)
      .select('*')
      .single()),
    insertAccountIfMissing: async (row) => {
      const inserted = unwrap(await activeClient()
        .from('child_accounts')
        .upsert(row, { onConflict: 'child_id', ignoreDuplicates: true })
        .select('child_id')
        .maybeSingle());
      return !!inserted;
    },
    updateAccount: async (childId, patch) => {
      unwrap(await activeClient().from('child_accounts').update(patch).eq('child_id', childId));
    },
    listActiveAccounts: async () => (unwrap(await activeClient()
      .from('child_accounts')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })) || []),
    listAccountsByIds: async (childIds) => (!childIds.length ? [] : (unwrap(await activeClient()
      .from('child_accounts')
      .select('*')
      .in('child_id', childIds)
      .is('deleted_at', null)) || [])),
    listAllChildAccounts: async () => (unwrap(await activeClient()
      .from('child_accounts')
      .select('*')) || []),

    // Parent-verified recovery requests
    findVerifiedSupportRequest: async (childId, parentEmail, since) => (unwrap(await activeClient()
      .from('support_requests')
      .select('id')
      .eq('child_id', childId)
      .eq('parent_email', parentEmail)
      .eq('parent_verified', true)
      .gte('created_at', since)
      .limit(1)) || []).length > 0,
    insertSupportRequest: async (row) => unwrap(await activeClient()
      .from('support_requests')
      .insert(row)
      .select('*')
      .single()),
    listSupportRequests: async () => (unwrap(await activeClient()
      .from('support_requests')
      .select('*')
      .order('created_at', { ascending: false })) || []),
    listSupportRequestsByIds: async (ids) => (!ids.length ? [] : (unwrap(await activeClient()
      .from('support_requests')
      .select('id, parent_verified')
      .in('id', ids)) || [])),
    upsertSupportRequests: async (rows) => {
      if (!rows.length) return;
      unwrap(await activeClient().from('support_requests').upsert(rows, { onConflict: 'id' }));
    },
    updateSupportRequest: async (id, patch) => {
      unwrap(await activeClient().from('support_requests').update(patch).eq('id', id));
    },
    deleteSupportRequest: async (id) => {
      unwrap(await activeClient().from('support_requests').delete().eq('id', id));
    },

    // Developer credentials and single-use reset links
    findDeveloperAuth: async () => unwrap(await activeClient()
      .from('developer_auth')
      .select('email, password_hash, password_salt')
      .eq('id', 'default')
      .maybeSingle()),
    upsertDeveloperAuth: async (row) => {
      unwrap(await activeClient().from('developer_auth').upsert(row, { onConflict: 'id' }));
    },
    upsertResetToken: async (token) => {
      unwrap(await activeClient().from('developer_reset_tokens').upsert(token, { onConflict: 'jti' }));
    },
    consumeResetToken: async (jti, usedAt) => {
      const data = unwrap(await activeClient()
        .from('developer_reset_tokens')
        .update({ used_at: usedAt })
        .eq('jti', jti)
        .is('used_at', null)
        .select('jti')
        .maybeSingle());
      return !!data;
    },

    // Parent email verification challenges
    upsertEmailVerification: async (row) => {
      unwrap(await activeClient()
        .from('parent_email_verifications')
        .upsert(row, { onConflict: 'child_id,parent_email' }));
    },
    findEmailVerification: async (childId, parentEmail) => unwrap(await activeClient()
      .from('parent_email_verifications')
      .select('id, code_hash, expires_at, attempts')
      .eq('child_id', childId)
      .eq('parent_email', parentEmail)
      .maybeSingle()),
    updateEmailVerificationAttempts: async (id, attempts) => {
      unwrap(await activeClient()
        .from('parent_email_verifications')
        .update({ attempts })
        .eq('id', id));
    },
    deleteEmailVerification: async (id) => {
      unwrap(await activeClient().from('parent_email_verifications').delete().eq('id', id));
    },

    // Distributed throttling
    findRateLimit: async (key) => unwrap(await activeClient()
      .from('auth_rate_limits')
      .select('count, first_at')
      .eq('key', key)
      .maybeSingle()),
    bumpRateLimit: async (key, windowSeconds) => Number(unwrap(await activeClient().rpc('bump_auth_failure', {
      p_key: key,
      p_window_seconds: windowSeconds,
    }))),
    deleteRateLimit: async (key) => {
      unwrap(await activeClient().from('auth_rate_limits').delete().eq('key', key));
    },

    // Client operation idempotency
    findSyncOperation: async (childId, operationId) => unwrap(await activeClient()
      .from('sync_operations')
      .select('action, response')
      .eq('child_id', childId)
      .eq('operation_id', operationId)
      .maybeSingle()),
    recordSyncOperation: async (row) => {
      unwrap(await activeClient().from('sync_operations').upsert(row, { onConflict: 'child_id,operation_id' }));
    },

    // Developer dashboard data
    upsertFeatureFlags: async (row) => {
      unwrap(await activeClient().from('feature_flags').upsert(row, { onConflict: 'id' }));
    },
    findFeatureFlags: async () => unwrap(await activeClient()
      .from('feature_flags')
      .select('flags')
      .eq('id', 'default')
      .maybeSingle()),
    upsertDeveloperUpdates: async (rows) => {
      for (const row of rows) {
        unwrap(await activeClient().from('developer_updates').upsert(row, { onConflict: 'id' }));
      }
    },
    listDeveloperUpdates: async () => (unwrap(await activeClient()
      .from('developer_updates')
      .select('*')
      .order('created_at', { ascending: false })) || []),
    upsertDeveloperTrash: async (row) => {
      unwrap(await activeClient().from('developer_trash').upsert(row, { onConflict: 'child_id' }));
    },
    insertDeveloperTrashIfMissing: async (row) => {
      const inserted = unwrap(await activeClient()
        .from('developer_trash')
        .upsert(row, { onConflict: 'child_id', ignoreDuplicates: true })
        .select('child_id')
        .maybeSingle());
      return !!inserted;
    },
    listDeveloperTrash: async () => (unwrap(await activeClient()
      .from('developer_trash')
      .select('*')
      .order('deleted_at', { ascending: false })) || []),
    deleteDeveloperTrash: async (childId) => {
      unwrap(await activeClient().from('developer_trash').delete().eq('child_id', childId));
    },
    insertDeveloperAuditLogs: async (rows) => {
      if (rows.length) {
        unwrap(await activeClient().from('developer_audit_logs').upsert(rows, { onConflict: 'id', ignoreDuplicates: true }));
      }
    },
    listDeveloperAuditLogs: async (limit = 500) => (unwrap(await activeClient()
      .from('developer_audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(Math.min(500, Math.max(1, Number(limit) || 500)))) || []),
    insertDeveloperBackup: async (row) => {
      unwrap(await activeClient().from('developer_backups').insert(row));
    },
    listDeveloperBackups: async (limit = 10) => (unwrap(await activeClient()
      .from('developer_backups')
      .select('id, version, child_count, trash_count, created_at')
      .order('created_at', { ascending: false })
      .limit(Math.min(500, Math.max(1, Number(limit) || 10)))) || []),
    findDeveloperBackup: async (id) => unwrap(await activeClient()
      .from('developer_backups')
      .select('*')
      .eq('id', id)
      .maybeSingle()),
    deleteDeveloperBackup: async (id) => {
      unwrap(await activeClient().from('developer_backups').delete().eq('id', id));
    },
    upsertChildProgressSnapshot: async (row) => {
      unwrap(await activeClient().from('child_progress_snapshots').upsert(row, {
        onConflict: 'child_id,progress_hash',
        ignoreDuplicates: true,
      }));
    },
    listChildProgressSnapshots: async (childId, limit = 30) => (unwrap(await activeClient()
      .from('child_progress_snapshots')
      .select('id, child_id, progress_hash, progress, recorded_at')
      .eq('child_id', childId)
      .order('recorded_at', { ascending: false })
      .limit(Math.min(30, Math.max(1, Number(limit) || 30)))) || []),

    // Server-only Web Push subscriptions and idempotency records
    findPushSubscription: async (endpointHash) => unwrap(await activeClient()
      .from('push_subscriptions')
      .select('*')
      .eq('endpoint_hash', endpointHash)
      .maybeSingle()),
    listPushSubscriptions: async (childId = null) => {
      let query = activeClient().from('push_subscriptions').select('*');
      if (childId) query = query.eq('child_id', childId);
      return unwrap(await query) || [];
    },
    upsertPushSubscription: async (row) => {
      unwrap(await activeClient().from('push_subscriptions').upsert(row, { onConflict: 'endpoint_hash' }));
    },
    updatePushSubscription: async (endpointHash, childId, patch) => {
      unwrap(await activeClient()
        .from('push_subscriptions')
        .update(patch)
        .eq('endpoint_hash', endpointHash)
        .eq('child_id', childId));
    },
    deletePushSubscription: async (endpointHash, childId) => {
      unwrap(await activeClient()
        .from('push_subscriptions')
        .delete()
        .eq('endpoint_hash', endpointHash)
        .eq('child_id', childId));
    },
    deletePushSubscriptionsForChild: async (childId) => {
      unwrap(await activeClient().from('push_subscriptions').delete().eq('child_id', childId));
    },
    deletePushDeliveriesForChild: async (childId) => {
      unwrap(await activeClient().from('push_delivery_events').delete().eq('child_id', childId));
    },
    claimPushDelivery: async (eventId, endpointHash, childId, createdAt) => {
      const { error } = await activeClient().from('push_delivery_events').insert({
        event_id: eventId,
        endpoint_hash: endpointHash,
        child_id: childId,
        created_at: createdAt,
      });
      if (!error) return true;
      if (error.code === '23505') return false;
      throw new Error(error.message);
    },
    releasePushDelivery: async (eventId, endpointHash) => {
      unwrap(await activeClient()
        .from('push_delivery_events')
        .delete()
        .eq('event_id', eventId)
        .eq('endpoint_hash', endpointHash));
    },
    deleteOldPushDeliveryEvents: async (cutoff) => {
      unwrap(await activeClient()
        .from('push_delivery_events')
        .delete()
        .lt('created_at', cutoff));
    },

    // Child-facing video library content
    findLearningVideo: async (id) => unwrap(await activeClient()
      .from('learning_videos')
      .select('*')
      .eq('id', id)
      .maybeSingle()),
    listLearningVideos: async () => (unwrap(await activeClient()
      .from('learning_videos')
      .select('*')
      .order('created_at', { ascending: false })) || []),
    upsertLearningVideo: async (row) => {
      unwrap(await activeClient().from('learning_videos').upsert(row, { onConflict: 'id' }));
    },
    deleteLearningVideo: async (id) => {
      unwrap(await activeClient().from('learning_videos').delete().eq('id', id));
    },
  };
}

export default createSupabaseStore;
