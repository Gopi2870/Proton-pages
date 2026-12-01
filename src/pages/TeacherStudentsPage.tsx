import React, { useEffect, useState } from 'react';
import { Users, Download } from 'lucide-react';
import { educationService } from '../services/educationService';
import { TeacherStudentRosterItem } from '../types/education';

export const TeacherStudentsPage: React.FC = () => {
  const [roster, setRoster] = useState<TeacherStudentRosterItem[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    educationService
      .getTeacherStudents()
      .then((items) => {
        if (mounted) setRoster(items);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = roster.filter(
    (s) =>
      !search ||
      s.studentName.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.courseCode.toLowerCase().includes(search.toLowerCase())
  );

  const handleExport = async () => {
    const csvContent = await educationService.downloadTeacherGradebookCsv(undefined, filtered);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Proton_Chemistry_Gradebook_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-on-surface flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" /> Student Enrollment Roster
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Live student diagnostic profiles, quiz averages, and lab submission progress.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or course..."
            className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-surface-container text-xs text-on-surface"
          />
          <button
            type="button"
            onClick={handleExport}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface border border-surface-container-high transition flex items-center gap-2"
          >
            <Download className="w-3.5 h-3.5" /> Export Roster (.csv)
          </button>
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl overflow-hidden">
        <div className="p-4 bg-surface-container-low border-b border-surface-container flex justify-between items-center">
          <h3 className="text-sm font-semibold text-on-surface">
            Active Enrolled Students ({filtered.length})
          </h3>
        </div>
        {isLoading ? (
          <div className="p-6 text-xs text-on-surface-variant">Loading student roster...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-on-surface-variant">
              <thead className="bg-surface-container-low text-outline uppercase font-mono text-[10px] border-b border-surface-container">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">Progress</th>
                  <th className="p-3">Avg Quiz</th>
                  <th className="p-3">Submissions</th>
                  <th className="p-3">Intervention Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low">
                {filtered.map((s) => (
                  <tr key={`${s.studentId}-${s.courseId}`} className="hover:bg-surface-container-low/40 transition">
                    <td className="p-3 font-semibold text-on-surface">{s.studentName}</td>
                    <td className="p-3 font-mono">{s.email || '—'}</td>
                    <td className="p-3">{s.courseCode}</td>
                    <td className="p-3 font-mono font-bold text-primary">{s.progressPercent}%</td>
                    <td className="p-3 font-mono">
                      {s.averageQuizScore !== null && s.averageQuizScore !== undefined ? `${s.averageQuizScore}%` : '—'}
                    </td>
                    <td className="p-3">{s.submissionsCount}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          s.interventionNeeded
                            ? 'bg-rose-500/10 text-rose-500'
                            : 'bg-emerald-500/10 text-emerald-500'
                        }`}
                      >
                        {s.interventionNeeded ? 'Intervention Alert' : 'On Schedule'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
