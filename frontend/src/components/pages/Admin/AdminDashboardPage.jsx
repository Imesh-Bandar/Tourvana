import React, { useEffect, useState } from 'react';
import { api } from '../../../utils/api.js';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [roleCounts, setRoleCounts] = useState(null);
  const [pending, setPending] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [countsRes, pendingRes] = await Promise.all([
          api.getRoleCounts(),
          api.getPending('all', { full: true })
        ]);
        if (!mounted) return;
        setRoleCounts(countsRes.data || countsRes);
        setPending(pendingRes.data || pendingRes?.pending || []);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || 'Failed to load admin data');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  if (loading) return <div style={{ padding: 24 }}>Loading admin dashboard...</div>;
  if (error) return <div style={{ padding: 24, color: 'red' }}>{error}</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ fontSize: 24, marginBottom: 16 }}>Admin Dashboard</h2>

      <section style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, marginBottom: 8 }}>User Role Counts</h3>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {roleCounts ? Object.entries(roleCounts).map(([role, count]) => (
            <div key={role} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
              <div style={{ fontWeight: 600 }}>{role}</div>
              <div>{count}</div>
            </div>
          )) : <div>No data</div>}
        </div>
      </section>

      <section>
        <h3 style={{ fontSize: 18, marginBottom: 8 }}>Pending Verifications</h3>
        {pending.length === 0 ? (
          <div>No pending providers</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 8 }}>Name</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 8 }}>Email</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 8 }}>Role</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #eee', padding: 8 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((u) => (
                <tr key={u._id || u.id}>
                  <td style={{ borderBottom: '1px solid #f3f3f3', padding: 8 }}>{u.name}</td>
                  <td style={{ borderBottom: '1px solid #f3f3f3', padding: 8 }}>{u.email}</td>
                  <td style={{ borderBottom: '1px solid #f3f3f3', padding: 8 }}>{u.primary_role || u.role}</td>
                  <td style={{ borderBottom: '1px solid #f3f3f3', padding: 8 }}>
                    <button onClick={async () => {
                      await api.approveProvider(u._id || u.id);
                      // Refresh pending list
                      const pendingRes = await api.getPending('all', { full: true });
                      setPending(pendingRes.data || pendingRes?.pending || []);
                    }}>Approve</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

