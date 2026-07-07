import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, BookOpen, Users, GraduationCap, ClipboardList, Pencil, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { adminCourses, type AdminCourse } from '../../data/staffMock';

export function AdminCourses() {
  const [query, setQuery] = useState('');
  const [courses, setCourses] = useState<AdminCourse[]>(adminCourses);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Published' | 'Draft'>('All');
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    lecturer: 'Unassigned',
    capacity: '40'
  });
  const [editFormData, setEditFormData] = useState({
    name: '',
    lecturer: 'Unassigned',
    capacity: '40'
  });
  const filtered = useMemo(() => courses.filter(
    (c) => {
      const matchesQuery =
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.code.toLowerCase().includes(query.toLowerCase()) ||
        c.lecturer.toLowerCase().includes(query.toLowerCase()) ||
        c.faculty.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesQuery && matchesStatus;
    }
  ), [courses, query, statusFilter]);
  const publishedCount = courses.filter((course) => course.status === 'Published').length;
  const draftCount = courses.filter((course) => course.status === 'Draft').length;
  const totalEnrollment = courses.reduce((sum, course) => sum + course.enrolled, 0);

  const resetForm = () => {
    setFormData({ name: '', lecturer: 'Unassigned', capacity: '40' });
    setShowCreateForm(false);
  };

  const handleCreateCourse = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const capacity = Number(formData.capacity);

    if (!trimmedName || !Number.isFinite(capacity) || capacity <= 0) {
      return;
    }

    const nextId = Math.max(0, ...courses.map((c) => c.id)) + 1;
    const nextCourse: AdminCourse = {
      id: nextId,
      name: trimmedName,
      code: `NC${nextId}`,
      faculty: 'General Studies',
      lecturer: formData.lecturer || 'Unassigned',
      enrolled: 0,
      capacity,
      status: 'Draft',
    };

    setCourses((currentCourses) => [nextCourse, ...currentCourses]);
    resetForm();
  };

  const toggleCourseStatus = (courseId: number) => {
    setCourses((currentCourses) =>
      currentCourses.map((course) =>
        course.id === courseId
          ? {
              ...course,
              status: course.status === 'Published' ? 'Draft' : 'Published',
            }
          : course
      )
    );
  };

  const handleManageRoster = (courseId: number) => {
    setCourses((currentCourses) =>
      currentCourses.map((course) =>
        course.id === courseId
          ? {
              ...course,
              enrolled: Math.min(course.capacity, course.enrolled + 5),
            }
          : course
      )
    );
  };

  const openEditCourse = (course: AdminCourse) => {
    setEditingCourseId(course.id);
    setEditFormData({
      name: course.name,
      lecturer: course.lecturer,
      capacity: String(course.capacity)
    });
  };

  const handleUpdateCourse = (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingCourseId) return;

    const trimmedName = editFormData.name.trim();
    const capacity = Number(editFormData.capacity);

    if (!trimmedName || !Number.isFinite(capacity) || capacity <= 0) return;

    setCourses((currentCourses) =>
      currentCourses.map((course) =>
        course.id === editingCourseId
          ? {
              ...course,
              name: trimmedName,
              lecturer: editFormData.lecturer || 'Unassigned',
              capacity,
            }
          : course
      )
    );

    setEditingCourseId(null);
  };

  const handleDeleteCourse = (courseId: number) => {
    const courseToDelete = courses.find((course) => course.id === courseId);
    if (!courseToDelete) return;
    if (!window.confirm(`Delete ${courseToDelete.name}?`)) return;
    setCourses((currentCourses) => currentCourses.filter((course) => course.id !== courseId));
  };

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title="Course Catalog"
        subtitle="Manage university courses and assignments"
        action={
        <button
          type="button"
          onClick={() => setShowCreateForm((current) => !current)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-blue text-white rounded-lg text-sm font-medium hover:bg-brand-blueDark transition-colors shadow-sm shadow-brand-blue/20"
        >
            <Plus className="w-4 h-4" /> {showCreateForm ? 'Close form' : 'Create Course'}
          </button>
        } />

      {showCreateForm ? (
        <form onSubmit={handleCreateCourse} className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Course name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                placeholder="e.g. Artificial Intelligence"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Lecturer</label>
              <select
                value={formData.lecturer}
                onChange={(event) => setFormData((current) => ({ ...current, lecturer: event.target.value }))}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                <option value="Unassigned">Unassigned</option>
                <option value="Dr. Amina Toure">Dr. Amina Toure</option>
                <option value="Prof. Kwame Mensah">Prof. Kwame Mensah</option>
                <option value="Dr. Sara Lindqvist">Dr. Sara Lindqvist</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Max students</label>
              <input
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(event) => setFormData((current) => ({ ...current, capacity: event.target.value }))}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                required
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="submit" className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blueDark">
              Save course
            </button>
            <button type="button" onClick={resetForm} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {editingCourseId ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Edit course</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Update the selected course details.</p>
              </div>
              <button type="button" onClick={() => setEditingCourseId(null)} className="text-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">×</button>
            </div>
            <form onSubmit={handleUpdateCourse} className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Course name</label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(event) => setEditFormData((current) => ({ ...current, name: event.target.value }))}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Lecturer</label>
                <select
                  value={editFormData.lecturer}
                  onChange={(event) => setEditFormData((current) => ({ ...current, lecturer: event.target.value }))}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="Unassigned">Unassigned</option>
                  <option value="Dr. Amina Toure">Dr. Amina Toure</option>
                  <option value="Prof. Kwame Mensah">Prof. Kwame Mensah</option>
                  <option value="Dr. Sara Lindqvist">Dr. Sara Lindqvist</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Max students</label>
                <input
                  type="number"
                  min="1"
                  value={editFormData.capacity}
                  onChange={(event) => setEditFormData((current) => ({ ...current, capacity: event.target.value }))}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  required
                />
              </div>
              <div className="md:col-span-2 flex flex-wrap justify-end gap-3">
                <button type="button" onClick={() => setEditingCourseId(null)} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">Cancel</button>
                <button type="submit" className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blueDark">Save changes</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <div className="mb-6 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses by name, code, lecturer, or faculty..."
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-blue dark:text-white" />
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800">
          <button type="button" onClick={() => setStatusFilter('All')} className={`rounded-lg p-2 text-center transition-colors ${statusFilter === 'All' ? 'bg-brand-blue/10 text-brand-blue' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-700/50 dark:text-gray-300 dark:hover:bg-gray-700'}`}>
            <p className="text-lg font-semibold">{courses.length}</p>
            <p className="text-[11px]">Courses</p>
          </button>
          <button type="button" onClick={() => setStatusFilter('Published')} className={`rounded-lg p-2 text-center transition-colors ${statusFilter === 'Published' ? 'bg-brand-green/10 text-brand-green' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-700/50 dark:text-gray-300 dark:hover:bg-gray-700'}`}>
            <p className="text-lg font-semibold">{publishedCount}</p>
            <p className="text-[11px]">Published</p>
          </button>
          <button type="button" onClick={() => setStatusFilter('Draft')} className={`rounded-lg p-2 text-center transition-colors ${statusFilter === 'Draft' ? 'bg-brand-orange/10 text-brand-orange' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-700/50 dark:text-gray-300 dark:hover:bg-gray-700'}`}>
            <p className="text-lg font-semibold">{draftCount}</p>
            <p className="text-[11px]">Drafts</p>
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <ClipboardList className="w-4 h-4" />
        <span>{filtered.length} course{filtered.length === 1 ? '' : 's'} shown</span>
        <span className="text-gray-300">•</span>
        <span>{totalEnrollment} students enrolled across the catalog</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
            <GraduationCap className="mx-auto mb-3 h-10 w-10 text-gray-400" />
            <p className="font-medium text-gray-700 dark:text-gray-300">No courses match your search.</p>
            <p className="mt-1 text-sm">Try another course name, code, lecturer, or faculty.</p>
          </div>
        ) : filtered.map((course, i) =>
        <motion.div
          key={course.id}
          initial={{
            opacity: 0,
            y: 16
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: i * 0.05
          }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-card border border-gray-100 dark:border-gray-700/50 overflow-hidden flex flex-col">
          
            <div className="p-5 flex-1">
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-semibold px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md text-gray-600 dark:text-gray-300">
                  {course.code}
                </span>
                <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${course.status === 'Published' ? 'bg-brand-green/10 text-brand-green' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
                
                  {course.status}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 leading-tight">
                {course.name}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {course.faculty}
              </p>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <BookOpen className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-300">
                    Lecturer:
                  </span>
                  <span
                  className={`font-medium ${course.lecturer === 'Unassigned' ? 'text-brand-orange' : 'text-gray-900 dark:text-white'}`}>
                  
                    {course.lecturer}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-300">
                    Enrollment:
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {course.enrolled} / {course.capacity}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mt-1">
                  <div
                  className={`h-full rounded-full ${course.enrolled >= course.capacity ? 'bg-red-500' : 'bg-brand-blue'}`}
                  style={{
                    width: `${Math.min(100, course.enrolled / course.capacity * 100)}%`
                  }} />
                
                </div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 border-t border-gray-100 dark:border-gray-700/50 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toggleCourseStatus(course.id)}
                className="flex-1 min-w-[110px] py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                {course.status === 'Published' ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => handleManageRoster(course.id)}
                className="flex-1 min-w-[110px] py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                Manage Roster
              </button>
              <button
                type="button"
                onClick={() => openEditCourse(course)}
                className="flex-1 min-w-[110px] py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                <span className="inline-flex items-center gap-1"><Pencil className="w-4 h-4" /> Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteCourse(course.id)}
                className="flex-1 min-w-[110px] py-2 bg-white dark:bg-gray-700 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
              >
                <span className="inline-flex items-center gap-1"><Trash2 className="w-4 h-4" /> Delete</span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>);

}