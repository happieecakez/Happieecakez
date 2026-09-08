import { createClient } from '@supabase/supabase-js';

// In-memory fallback audit store
export interface AuditEntry {
  id: string;
  admin_id: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details?: Record<string, unknown>;
  ip_address?: string;
  created_at: string;
}

const memoryAuditLogs: AuditEntry[] = [];

export interface RecordAuditLogParams {
  admin_id?: string;
  adminId?: string;
  actor?: string;
  action: string;
  entity_type?: string;
  resourceType?: string;
  entity_id?: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ip_address?: string;
  ipAddress?: string;
  ip?: string;
}

/**
 * Records a security audit log for admin operations
 */
export async function logAdminAction(params: RecordAuditLogParams): Promise<void> {
  const timestamp = new Date().toISOString();
  const adminId = params.admin_id || params.adminId || params.actor || 'admin';
  const entityType = params.entity_type || params.resourceType || 'system';
  const entityId = params.entity_id || params.resourceId;
  const ip = params.ip_address || params.ipAddress || params.ip || '127.0.0.1';

  const entry: AuditEntry = {
    id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    admin_id: adminId,
    action: params.action,
    entity_type: entityType,
    entity_id: entityId,
    details: params.details || {},
    ip_address: ip,
    created_at: timestamp,
  };

  // 1. Keep in memory for fast local queries/fallback
  memoryAuditLogs.unshift(entry);
  if (memoryAuditLogs.length > 500) {
    memoryAuditLogs.pop();
  }

  // 2. Persist to Supabase audit_logs table if configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && serviceRoleKey) {
    try {
      const supabase = createClient(supabaseUrl, serviceRoleKey);
      await supabase.from('audit_logs').insert([
        {
          admin_id: entry.admin_id,
          action: entry.action,
          entity_type: entry.entity_type,
          entity_id: entry.entity_id,
          details: entry.details,
          ip_address: entry.ip_address,
          created_at: entry.created_at,
        },
      ]);
    } catch (err) {
      console.warn('[Audit Log] Failed to write to Supabase audit_logs table:', err);
    }
  }

  console.log(`[AUDIT] ${timestamp} | ${entry.admin_id} | ${entry.action} | ${entry.entity_type} ${entry.entity_id ? `(${entry.entity_id})` : ''}`);
}

export const recordAuditLog = logAdminAction;

/**
 * Retrieve recent in-memory audit logs (useful for admin diagnostics)
 */
export function getRecentAuditLogs(limit: number = 50): AuditEntry[] {
  return memoryAuditLogs.slice(0, limit);
}
