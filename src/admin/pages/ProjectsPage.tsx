import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { createRecord, deleteRecord, fetchCollection, updateRecord } from '@/src/services/api';
import { useAuth } from '@/src/context/AuthContext';
import { PROJECT_STATUSES } from '@/src/data/defaults';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { formatCurrencyIdr, formatDateShort, formatDateTime, generateRequestCode } from '@/src/utils/format';
import type { ProjectRecord, ProjectStatus, ProjectUpdate } from '@/src/types';

export default function ProjectsPage() {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Partial<ProjectRecord> | null>(null);
  const [updateText, setUpdateText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCollection<ProjectRecord>('projects');
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data proyek.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openEditor = async (proj: Partial<ProjectRecord>) => {
    setEditing(proj);
    setUpdateText('');
    if (proj.id) {
      try {
        const data = await fetchCollection<ProjectUpdate>(
          'project_updates',
          `project_id=${encodeURIComponent(proj.id)}`,
        );
        setUpdates(data);
      } catch {
        setUpdates([]);
      }
    } else {
      setUpdates([]);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');

    const payload = {
      project_code: editing.project_code || generateRequestCode().replace('ELQ', 'PRJ'),
      title: (editing.title || '').trim(),
      client_name: editing.client_name?.trim() || null,
      service_type: (editing.service_type || 'Company Profile').trim(),
      status: (editing.status || 'Discovery') as ProjectStatus,
      progress: Math.min(100, Math.max(0, Number(editing.progress || 0))),
      contract_value: Math.max(0, Number(editing.contract_value || 0)),
      deadline: editing.deadline || null,
      assigned_developer: editing.assigned_developer?.trim() || null,
      assigned_marketing: editing.assigned_marketing?.trim() || null,
      notes: editing.notes?.trim() || null,
      live_url: editing.live_url?.trim() || null,
    };

    try {
      if (editing.id) {
        await updateRecord('projects', editing.id, payload);
      } else {
        await createRecord('projects', payload);
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan proyek.');
    } finally {
      setSaving(false);
    }
  };

  const handlePostUpdate = async () => {
    if (!editing?.id || !updateText.trim()) return;
    try {
      await createRecord('project_updates', {
        project_id: editing.id,
        author_name: profile?.full_name || 'Admin',
        summary: updateText.trim(),
        progress_snapshot: Number(editing.progress || 0),
      });
      setUpdateText('');
      const data = await fetchCollection<ProjectUpdate>(
        'project_updates',
        `project_id=${encodeURIComponent(editing.id)}`,
      );
      setUpdates(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mencatat pembaruan.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord('projects', deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus proyek.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#29352D]">Manajemen Proyek</h1>
          <p className="text-xs text-[#777B62] mt-1">{projects.length} proyek tercatat</p>
        </div>
        <button
          type="button"
          onClick={() =>
            void openEditor({
              title: '',
              service_type: 'Company Profile',
              status: 'Discovery',
              progress: 10,
            })
          }
          className="inline-flex items-center gap-1.5 bg-[#29352D] text-[#F3EFE5] px-4 py-2 text-xs font-medium cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Proyek Baru</span>
        </button>
      </div>

      {error && (
        <div className="border border-[#8B2E2E]/30 bg-[#8B2E2E]/8 px-4 py-2.5 text-xs text-[#8B2E2E]">
          {error}
        </div>
      )}

      <div className="bg-[#FAF8F3] border border-[#DED5C5] overflow-x-auto">
        {loading ? (
          <div className="p-6 h-32 skeleton-block" />
        ) : projects.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#777B62]">
            Belum ada proyek tercatat. Buat proyek aktif pertama untuk memantau progres.
          </div>
        ) : (
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-[#DED5C5] text-left text-xs text-[#777B62]">
                <th className="py-3 px-4 font-medium">Proyek</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Progres</th>
                <th className="py-3 px-4 font-medium">Tenggat</th>
                <th className="py-3 px-4 font-medium">Tim</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DED5C5]/70">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-[#F3EFE5]/60">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#29352D]">{p.title}</p>
                    <p className="text-xs text-[#777B62]">
                      {p.project_code} · {p.client_name || 'Internal'}
                      {p.contract_value ? ` · ${formatCurrencyIdr(p.contract_value)}` : ''}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#29352D] font-medium">{p.status}</td>
                  <td className="py-3 px-4 text-xs tabular-nums text-[#5C544D] w-36">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-[#DED5C5]">
                        <div
                          className="h-full bg-[#29352D]"
                          style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }}
                        />
                      </div>
                      <span>{p.progress}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#777B62] tabular-nums">
                    {formatDateShort(p.deadline)}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5C544D]">
                    {[p.assigned_developer, p.assigned_marketing].filter(Boolean).join(' · ') || '—'}
                  </td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => void openEditor(p)}
                      className="text-xs font-medium text-[#29352D] underline cursor-pointer"
                    >
                      Kelola
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      aria-label={`Hapus ${p.title}`}
                      className="text-[#8B2E2E] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-[#1E2821]/55">
          <div className="w-full max-w-xl h-full bg-[#FAF8F3] border-l border-[#DED5C5] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#DED5C5] pb-3">
              <h2 className="font-editorial text-2xl text-[#29352D]">
                {editing.id ? 'Kelola Proyek' : 'Proyek Baru'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span>Judul Proyek *</span>
                <input
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span>Nama Klien</span>
                  <input
                    value={editing.client_name || ''}
                    onChange={(e) => setEditing({ ...editing, client_name: e.target.value })}
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span>Jenis Layanan</span>
                  <input
                    value={editing.service_type || ''}
                    onChange={(e) => setEditing({ ...editing, service_type: e.target.value })}
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span>Status</span>
                  <select
                    value={editing.status || 'Discovery'}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value as ProjectStatus })}
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span>Tenggat Waktu</span>
                  <input
                    type="date"
                    value={editing.deadline || ''}
                    onChange={(e) => setEditing({ ...editing, deadline: e.target.value })}
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>Developer</span>
                  <input
                    value={editing.assigned_developer || ''}
                    onChange={(e) => setEditing({ ...editing, assigned_developer: e.target.value })}
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span>Nilai Kontrak (IDR)</span>
                  <input
                    type="number"
                    min={0}
                    value={editing.contract_value ?? 0}
                    onChange={(e) => setEditing({ ...editing, contract_value: Number(e.target.value) })}
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>Marketing</span>
                  <input
                    value={editing.assigned_marketing || ''}
                    onChange={(e) => setEditing({ ...editing, assigned_marketing: e.target.value })}
                    className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span>Progres: {editing.progress || 0}%</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={editing.progress || 0}
                  onChange={(e) => setEditing({ ...editing, progress: Number(e.target.value) })}
                  className="w-full accent-[#29352D]"
                />
              </label>

              <label className="block space-y-1">
                <span>Catatan</span>
                <textarea
                  rows={3}
                  value={editing.notes || ''}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                  className="w-full bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="submit" disabled={saving} className="bg-[#29352D] text-[#F3EFE5] px-5 py-2 text-xs font-medium cursor-pointer">
                  {saving ? 'Menyimpan...' : 'Simpan Proyek'}
                </button>
              </div>
            </form>

            {editing.id && (
              <div className="pt-6 border-t border-[#DED5C5] space-y-4">
                <h3 className="font-editorial text-xl text-[#29352D]">Pembaruan Proyek</h3>
                <div className="flex gap-2">
                  <input
                    value={updateText}
                    onChange={(e) => setUpdateText(e.target.value)}
                    placeholder="Catat perkembangan terbaru..."
                    className="flex-1 bg-[#F3EFE5] border border-[#DED5C5] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handlePostUpdate()}
                    className="px-4 py-2 bg-[#29352D] text-[#F3EFE5] text-xs cursor-pointer"
                  >
                    Kirim
                  </button>
                </div>
                <div className="space-y-3">
                  {updates.length === 0 ? (
                    <p className="text-xs text-[#777B62]">Belum ada catatan perkembangan.</p>
                  ) : (
                    updates.map((u) => (
                      <div key={u.id} className="border-t border-[#DED5C5] pt-2 text-xs space-y-1">
                        <p className="text-[#38322D]">{u.summary}</p>
                        <p className="text-[#777B62] tabular-nums">
                          {u.author_name} · {u.progress_snapshot}% · {formatDateTime(u.created_at)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Proyek"
        description={`Hapus proyek "${deleteTarget?.title || ''}"?`}
        confirmLabel="Hapus"
        destructive
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
