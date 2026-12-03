/**
 * TeacherService - Classroom management for teachers
 * Manages students, classes, assignments, and class progress tracking
 */
import { StorageService } from './StorageService';
import TeacherAuthService from './TeacherAuthService';
import { ChildAccountService } from './ChildAccountService';

const CLASSES_KEY = 'makenna_classes_v1';
const ASSIGNMENTS_KEY = 'makenna_assignments_v1';
const TEACHER_KEY = 'makenna_teacher_v1';
const LEGACY_IMPORTED_KEY = 'makenna_teacher_legacy_imported_v1';

export class TeacherService {
  static isAuthorized() {
    return !!TeacherAuthService.getToken();
  }
  static async authorize() {
    await TeacherAuthService.ensureSession();
    return true;
  }

  static activeChildId() {
    return ChildAccountService.getActiveChildId()?.toLowerCase() || null;
  }

  static cacheKey(baseKey, childId = this.activeChildId()) {
    return childId ? `${baseKey}_${childId}` : null;
  }

  static cacheData(data, childId = this.activeChildId()) {
    if (!childId || !data) return;
    const saved = [
      StorageService.set(this.cacheKey(CLASSES_KEY, childId), Array.isArray(data.classes) ? data.classes : []),
      StorageService.set(this.cacheKey(ASSIGNMENTS_KEY, childId), Array.isArray(data.assignments) ? data.assignments : []),
      StorageService.set(this.cacheKey(TEACHER_KEY, childId), data.teacher || null),
    ];
    if (saved.some(value => !value)) {
      console.warn('Teacher data was saved on the server but could not fully update the offline cache.');
    }
  }

  static async request(action, payload = {}, childId = this.activeChildId()) {
    if (!childId) throw new Error('Sign in before using teacher data.');
    const response = await TeacherAuthService.authorizedFetch('/api/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result?.success) {
      throw new Error(result?.error || 'Teacher data could not be saved.');
    }
    if (result.data) this.cacheData(result.data, childId);
    return result;
  }

  static async load() {
    const childId = this.activeChildId();
    if (!childId) throw new Error('Sign in before loading teacher data.');
    const importLegacy = StorageService.get(LEGACY_IMPORTED_KEY, false) !== true;
    const legacyData = importLegacy
      ? {
        classes: StorageService.get(CLASSES_KEY, []),
        assignments: StorageService.get(ASSIGNMENTS_KEY, []),
        teacher: StorageService.get(TEACHER_KEY, null),
      }
      : undefined;
    const result = await this.request('load', { legacyData }, childId);
    if (importLegacy && !StorageService.set(LEGACY_IMPORTED_KEY, true)) {
      console.warn('Teacher data was imported, but the local migration marker could not be saved.');
    }
    return result.data;
  }

  /**
   * Get teacher profile
   */
  static getTeacher() {
    const key = this.cacheKey(TEACHER_KEY);
    return key ? StorageService.get(key, null) : null;
  }

  /**
   * Set teacher profile
   */
  static async setTeacher(teacherData) {
    await this.request('update_teacher', { teacher: teacherData });
  }

  /**
   * Get all classes
   */
  static getClasses() {
    const key = this.cacheKey(CLASSES_KEY);
    return key ? StorageService.get(key, []) : [];
  }

  /**
   * Get class by ID
   */
  static getClass(classId) {
    const classes = this.getClasses();
    return classes.find(c => c.id === classId);
  }

  /**
   * Create a new class
   */
  static requireAuth() {
    if (!this.isAuthorized()) throw new Error('Teacher authorization required.');
  }

  static async createClass(classData) {
    const result = await this.request('create_class', { classData });
    return result.result?.classItem?.id;
  }

  static async updateClass(classId, classData) {
    await this.request('update_class', { classId, classData });
    return true;
  }

  static async deleteClass(classId) {
    await this.request('delete_class', { classId });
    return true;
  }

  /**
   * Add student to class
   */
  static async addStudentToClass(classId, childId) {
    await this.request('add_student', { classId, studentId: childId });
    return true;
  }

  /**
   * Remove student from class
   */
  static async removeStudentFromClass(classId, childId) {
    await this.request('remove_student', { classId, studentId: childId });
    return true;
  }

  /**
   * Get assignments for a class
   */
  static getAssignments(classId) {
    const key = this.cacheKey(ASSIGNMENTS_KEY);
    const assignments = key ? StorageService.get(key, []) : [];
    return assignments.filter(a => a.classId === classId);
  }

  /**
   * Create an assignment
   */
  static async createAssignment(assignmentData) {
    const result = await this.request('create_assignment', { assignmentData });
    return result.result?.assignment?.id;
  }

  /**
   * Submit assignment
   */
  static async submitAssignment(assignmentId, childId, submission) {
    await this.request('submit_assignment', { assignmentId, studentId: childId, submission });
    return true;
  }

  /**
   * Grade assignment
   */
  static async gradeAssignment(assignmentId, childId, grade, feedback) {
    await this.request('grade_assignment', {
      assignmentId,
      studentId: childId,
      grade,
      feedback,
    });
    return true;
  }

  /**
   * Get class statistics
   */
  static getClassStats(classId, getChildData) {
    const classData = this.getClass(classId);
    if (!classData) return null;

    const stats = {
      totalStudents: classData.studentIds.length,
      averageProgress: 0,
      completedAssignments: 0,
      pendingAssignments: 0
    };

    // Calculate average progress
    if (getChildData && classData.studentIds.length > 0) {
      let totalProgress = 0;
      classData.studentIds.forEach(childId => {
        const child = getChildData(childId);
        if (child) {
          totalProgress += (child.progress?.completion || 0);
        }
      });
      stats.averageProgress = totalProgress / classData.studentIds.length;
    }

    return stats;
  }

  /**
   * Get all assignments
   */
  static getAllAssignments() {
    const key = this.cacheKey(ASSIGNMENTS_KEY);
    return key ? StorageService.get(key, []) : [];
  }

  /**
   * Delete assignment
   */
  static async deleteAssignment(assignmentId) {
    await this.request('delete_assignment', { assignmentId });
    return true;
  }
}