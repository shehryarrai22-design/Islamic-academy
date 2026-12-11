import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, Bell, BookOpen, BookMarked, CalendarDays, GraduationCap, Menu, MoonStar, PlayCircle, ShieldCheck, Sparkles, Users, X, UserRound, Pencil, Save } from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'

function getEnrollmentStatusLabel(status: string) {
  const normalized = (status || 'pending').toLowerCase()
  if (normalized === 'active' || normalized === 'approved') return 'Approved'
  if (normalized === 'rejected') return 'Rejected'
  if (normalized === 'completed') return 'Completed'
  if (normalized === 'cancelled') return 'Cancelled'
  return 'Pending'
}

function canOpenEnrolledCourse(status: string) {
  return ['active', 'approved', 'completed'].includes((status || '').toLowerCase())
}

const benefits = [
  { icon: Users, title: 'Dedicated teachers', text: 'Learn with caring teachers who guide your progress.' },
  { icon: CalendarDays, title: 'Flexible learning', text: 'Find a learning routine that fits your day.' },
  { icon: BookMarked, title: 'Clear progress', text: 'Keep your lessons and learning journey organised.' },
]

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [isRegister, setIsRegister] = useState(false)
  const [forgotMode, setForgotMode] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [profileName, setProfileName] = useState('')
  const [profilePhone, setProfilePhone] = useState('')
  const [profileAvatarUrl, setProfileAvatarUrl] = useState('')
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileNotice, setProfileNotice] = useState('')
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [accountNewPassword, setAccountNewPassword] = useState('')
  const [accountConfirmPassword, setAccountConfirmPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [myCourses, setMyCourses] = useState<any[]>([])
  const [classSessions, setClassSessions] = useState<any[]>([])
  const [classSessionsLoading, setClassSessionsLoading] = useState(false)
  const [classSessionsNotice, setClassSessionsNotice] = useState('')
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([])
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [attendanceNotice, setAttendanceNotice] = useState('')
  const [notifications, setNotifications] = useState<any[]>([])
  const [notificationsLoading, setNotificationsLoading] = useState(false)
  const [notificationsNotice, setNotificationsNotice] = useState('')
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [coursesNotice, setCoursesNotice] = useState('')
  const [selectedCourse, setSelectedCourse] = useState<any>(null)
  const [lessons, setLessons] = useState<any[]>([])
  const [lessonsLoading, setLessonsLoading] = useState(false)
  const [lessonsNotice, setLessonsNotice] = useState('')
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null)
  const [lessonProgress, setLessonProgress] = useState<Record<string, any>>({})
  const [courseLearningLessons, setCourseLearningLessons] = useState<any[]>([])
  const [lessonProgressBusyId, setLessonProgressBusyId] = useState<string | null>(null)
  const [lessonProgressNotice, setLessonProgressNotice] = useState('')
  const [userRole, setUserRole] = useState('')
  const [adminCourses, setAdminCourses] = useState<any[]>([])
  const [courseTitle, setCourseTitle] = useState('')
  const [courseDescription, setCourseDescription] = useState('')
  const [courseActive, setCourseActive] = useState(true)
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null)
  const [adminLessons, setAdminLessons] = useState<any[]>([])
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null)
  const [adminCourseId, setAdminCourseId] = useState('')
  const [lessonTitle, setLessonTitle] = useState('')
  const [lessonDescription, setLessonDescription] = useState('')
  const [lessonContent, setLessonContent] = useState('')
  const [lessonVideoUrl, setLessonVideoUrl] = useState('')
  const [lessonPdfUrl, setLessonPdfUrl] = useState('')
  const [lessonOrder, setLessonOrder] = useState('1')
  const [lessonPublished, setLessonPublished] = useState(true)
  const [adminBusy, setAdminBusy] = useState(false)
  const [adminNotice, setAdminNotice] = useState('')
  const [adminStats, setAdminStats] = useState<any>(null)
  const [adminStatsLoading, setAdminStatsLoading] = useState(false)
  const [adminStatsNotice, setAdminStatsNotice] = useState('')
  const [publicCourses, setPublicCourses] = useState<any[]>([])
  const [publicCoursesLoading, setPublicCoursesLoading] = useState(true)
  const [publicCoursesNotice, setPublicCoursesNotice] = useState('')
  const [enrollmentBusyCourseId, setEnrollmentBusyCourseId] = useState<string | null>(null)
  const [enrollmentRequestNotice, setEnrollmentRequestNotice] = useState('')
  const [activeAdminPage, setActiveAdminPage] = useState('dashboard')
  const [academyStudents, setAcademyStudents] = useState<any[]>([])
  const [studentsLoading, setStudentsLoading] = useState(false)
  const [studentsNotice, setStudentsNotice] = useState('')
  const [studentSearch, setStudentSearch] = useState('')
  const [academyTeachers, setAcademyTeachers] = useState<any[]>([])
  const [teachersLoading, setTeachersLoading] = useState(false)
  const [teachersNotice, setTeachersNotice] = useState('')
  const [teacherSearch, setTeacherSearch] = useState('')
  const [showAddTeacher, setShowAddTeacher] = useState(false)
  const [teacherName, setTeacherName] = useState('')
  const [teacherEmail, setTeacherEmail] = useState('')
  const [teacherPhone, setTeacherPhone] = useState('')
  const [teacherInviteBusy, setTeacherInviteBusy] = useState(false)
  const [academyEnrollments, setAcademyEnrollments] = useState<any[]>([])
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false)
  const [enrollmentsNotice, setEnrollmentsNotice] = useState('')
  const [enrollmentSearch, setEnrollmentSearch] = useState('')
  const [enrollmentActionId, setEnrollmentActionId] = useState<string | null>(null)
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [announcementsLoading, setAnnouncementsLoading] = useState(false)
  const [announcementsNotice, setAnnouncementsNotice] = useState('')
  const [announcementTitle, setAnnouncementTitle] = useState('')
  const [announcementMessage, setAnnouncementMessage] = useState('')
  const [announcementPublished, setAnnouncementPublished] = useState(true)
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<string | null>(null)
  const [announcementBusy, setAnnouncementBusy] = useState(false)

  const [adminClassSessions, setAdminClassSessions] = useState<any[]>([])
  const [classSessionsAdminLoading, setClassSessionsAdminLoading] = useState(false)
  const [classSessionsAdminNotice, setClassSessionsAdminNotice] = useState('')
  const [classTitle, setClassTitle] = useState('')
  const [classDescription, setClassDescription] = useState('')
  const [classCourseId, setClassCourseId] = useState('')
  const [classScheduledAt, setClassScheduledAt] = useState('')
  const [classMeetingUrl, setClassMeetingUrl] = useState('')
  const [activeJitsiClass, setActiveJitsiClass] = useState<{ title: string; room: string } | null>(null)
  const [classPublished, setClassPublished] = useState(true)
  const [editingClassId, setEditingClassId] = useState<string | null>(null)
  const [classBusy, setClassBusy] = useState(false)
  const [selectedAttendanceSessionId, setSelectedAttendanceSessionId] = useState('')
  const [attendanceStudents, setAttendanceStudents] = useState<any[]>([])
  const [attendanceRoster, setAttendanceRoster] = useState<Record<string, any>>({})
  const [attendanceRosterLoading, setAttendanceRosterLoading] = useState(false)
  const [attendanceRosterNotice, setAttendanceRosterNotice] = useState('')
  const [attendanceSavingStudentId, setAttendanceSavingStudentId] = useState<string | null>(null)
  const [recordings, setRecordings] = useState<any[]>([])
  const [recordingsLoading, setRecordingsLoading] = useState(false)
  const [recordingsNotice, setRecordingsNotice] = useState('')
  const [recordingTitle, setRecordingTitle] = useState('')
  const [recordingDescription, setRecordingDescription] = useState('')
  const [recordingSource, setRecordingSource] = useState<'upload' | 'youtube'>('upload')
  const [recordingVideoUrl, setRecordingVideoUrl] = useState('')
  const [recordingPdfUrl, setRecordingPdfUrl] = useState('')
  const [recordingCategory, setRecordingCategory] = useState('')
  const [recordingCourseId, setRecordingCourseId] = useState('')
  const [recordingPublished, setRecordingPublished] = useState(true)
  const [recordingFile, setRecordingFile] = useState<File | null>(null)
  const [editingRecordingId, setEditingRecordingId] = useState<string | null>(null)
  const [recordingBusy, setRecordingBusy] = useState(false)
  const [studentRecordings, setStudentRecordings] = useState<any[]>([])
  const [studentRecordingProgress, setStudentRecordingProgress] = useState<Record<string, any>>({})
  const [studentRecordingsLoading, setStudentRecordingsLoading] = useState(false)
  const [studentRecordingsNotice, setStudentRecordingsNotice] = useState('')
  const [activeRecording, setActiveRecording] = useState<any>(null)
  const [activeRecordingUrl, setActiveRecordingUrl] = useState('')
  const [recordingPlayerLoading, setRecordingPlayerLoading] = useState(false)
  const [recordingPlaybackRate, setRecordingPlaybackRate] = useState(1)

  useEffect(() => {
    if (!supabase) {
      setPublicCoursesLoading(false)
      setPublicCoursesNotice('Course listings are temporarily unavailable.')
      return
    }
    let active = true
    supabase.from('courses').select('id, title, description')
      .eq('is_active', true)
      .order('title', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return
        if (error) setPublicCoursesNotice('Courses could not be loaded right now.')
        else setPublicCourses(data || [])
        setPublicCoursesLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setCurrentUser(data.session?.user ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setCurrentUser(session?.user ?? null)
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true)
        setForgotMode(false)
        setIsRegister(false)
        setShowLogin(true)
        setNotice('Choose a new password for your account.')
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase || !currentUser) {
      setUserRole('')
      return
    }
    let active = true
    supabase.from('user_roles').select('role').eq('user_id', currentUser.id).maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) setProfileNotice('Could not verify account permissions.')
        else setUserRole(data?.role || 'student')
      })
    return () => { active = false }
  }, [currentUser?.id])

  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole)) {
      setAdminStats(null)
      return
    }
    let active = true
    setAdminStatsLoading(true)
    setAdminStatsNotice('')
    supabase.rpc('get_admin_dashboard_stats')
      .then(({ data, error }) => {
        if (!active) return
        if (error) setAdminStatsNotice(error.message)
        else setAdminStats(data?.[0] || null)
        setAdminStatsLoading(false)
      })
    return () => { active = false }
  }, [userRole])

  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole) || activeAdminPage !== 'teachers') return
    let active = true
    setTeachersLoading(true)
    setTeachersNotice('')
    supabase.rpc('get_academy_teachers')
      .then(({ data, error }) => {
        if (!active) return
        if (error) setTeachersNotice(error.message)
        else setAcademyTeachers(data || [])
        setTeachersLoading(false)
      })
    return () => { active = false }
  }, [userRole, activeAdminPage])

  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole) || activeAdminPage !== 'enrollments') return
    let active = true
    setEnrollmentsLoading(true)
    setEnrollmentsNotice('')
    supabase.rpc('get_academy_enrollments')
      .then(({ data, error }) => {
        if (!active) return
        if (error) setEnrollmentsNotice(error.message)
        else setAcademyEnrollments(data || [])
        setEnrollmentsLoading(false)
      })
    return () => { active = false }
  }, [userRole, activeAdminPage])

  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole) || activeAdminPage !== 'students') return
    let active = true
    setStudentsLoading(true)
    setStudentsNotice('')
    supabase.rpc('get_academy_students')
      .then(({ data, error }) => {
        if (!active) return
        if (error) setStudentsNotice(error.message)
        else setAcademyStudents(data || [])
        setStudentsLoading(false)
      })
    return () => { active = false }
  }, [userRole, activeAdminPage])

  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole)) return
    let active = true
    supabase.from('courses').select('id, title').order('title')
      .then(({ data, error }) => {
        if (!active) return
        if (error) setAdminNotice(error.message)
        else {
          setAdminCourses(data || [])
          if (data?.length) setAdminCourseId((current) => current || data[0].id)
        }
      })
    return () => { active = false }
  }, [userRole])

  useEffect(() => {
    if (!supabase || !currentUser) return
    let active = true
    supabase.from('profiles').select('full_name, phone, avatar_url').eq('id', currentUser.id).maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) { setProfileNotice('Could not load profile details.'); return }
        setProfileName(data?.full_name || currentUser.user_metadata?.full_name || '')
        setProfilePhone(data?.phone || '')
        setProfileAvatarUrl(data?.avatar_url || '')
      })
    return () => { active = false }
  }, [currentUser?.id])

  useEffect(() => {
    if (!supabase || !currentUser) return
    const client = supabase
    let active = true
    async function loadMyCourses() {
      setCoursesLoading(true)
      setCoursesNotice('')
      try {
        const { data: enrollments, error: enrollmentError } = await client.from('enrollments').select('course_id, status').eq('student_id', currentUser.id)
        if (enrollmentError) throw enrollmentError
        const ids = (enrollments || []).map((item: any) => item.course_id)
        if (!ids.length) { if (active) setMyCourses([]); return }
        const { data: courseRows, error: courseError } = await client.from('courses').select('id, title, description').in('id', ids)
        if (courseError) throw courseError
        if (active) setMyCourses((courseRows || []).map((course: any) => ({ ...course, enrollmentStatus: enrollments?.find((item: any) => item.course_id === course.id)?.status || 'pending' })))
      } catch (error) {
        console.error('My Courses loading failed:', error)
        const message = typeof error === 'object' && error !== null && 'message' in error ? String((error as { message: unknown }).message) : error instanceof Error ? error.message : 'Unknown database error'
        if (active) setCoursesNotice(message)
      } finally { if (active) setCoursesLoading(false) }
    }
    loadMyCourses()
    return () => { active = false }
  }, [currentUser?.id])

  useEffect(() => {
    if (!supabase || !currentUser) {
      setClassSessions([])
      setAttendanceRecords([])
      return
    }
    const client = supabase
    let active = true
    setClassSessionsLoading(true)
    setAttendanceLoading(true)
    setClassSessionsNotice('')
    setAttendanceNotice('')
    async function loadStudentClassInfo() {
      const [sessionsResult, attendanceResult] = await Promise.all([
        client.from('class_sessions')
          .select('id, title, description, scheduled_at, meeting_url, courses(title)')
          .eq('is_published', true)
          .gte('scheduled_at', new Date().toISOString())
          .order('scheduled_at', { ascending: true })
          .limit(20),
        client.from('attendance')
          .select('id, status, marked_at, class_sessions(title, scheduled_at)')
          .eq('student_id', currentUser.id)
          .order('marked_at', { ascending: false })
          .limit(50),
      ])
      if (!active) return
      if (sessionsResult.error) setClassSessionsNotice(sessionsResult.error.message)
      else setClassSessions(sessionsResult.data || [])
      if (attendanceResult.error) setAttendanceNotice(attendanceResult.error.message)
      else setAttendanceRecords(attendanceResult.data || [])
      setClassSessionsLoading(false)
      setAttendanceLoading(false)
    }
    loadStudentClassInfo().catch(error => {
      if (!active) return
      const message = error instanceof Error ? error.message : 'Could not load class information.'
      setClassSessionsNotice(message)
      setAttendanceNotice(message)
      setClassSessionsLoading(false)
      setAttendanceLoading(false)
    })
    return () => { active = false }
  }, [currentUser?.id])


  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole) || activeAdminPage !== 'classes') return
    let active = true
    setClassSessionsAdminLoading(true)
    setClassSessionsAdminNotice('')
    supabase.from('class_sessions')
      .select('id, course_id, title, description, scheduled_at, meeting_url, is_published, courses(title)')
      .order('scheduled_at', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return
        if (error) setClassSessionsAdminNotice(error.message)
        else {
          setAdminClassSessions(data || [])
          setSelectedAttendanceSessionId(current => current || data?.[0]?.id || '')
        }
        setClassSessionsAdminLoading(false)
      })
    return () => { active = false }
  }, [userRole, activeAdminPage])

  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole) || activeAdminPage !== 'classes') return
    let active = true
    setAttendanceRosterLoading(true)
    setAttendanceRosterNotice('')
    supabase.rpc('get_academy_students').then(({ data, error }) => {
      if (!active) return
      if (error) setAttendanceRosterNotice('Could not load the student list: ' + error.message)
      else setAttendanceStudents(data || [])
      setAttendanceRosterLoading(false)
    })
    return () => { active = false }
  }, [userRole, activeAdminPage])

  useEffect(() => {
    if (!supabase || !selectedAttendanceSessionId || activeAdminPage !== 'classes') {
      setAttendanceRoster({})
      return
    }
    let active = true
    setAttendanceRosterLoading(true)
    setAttendanceRosterNotice('')
    supabase.from('attendance').select('id, student_id, status')
      .eq('session_id', selectedAttendanceSessionId)
      .then(({ data, error }) => {
        if (!active) return
        if (error) setAttendanceRosterNotice('Could not load attendance: ' + error.message)
        else setAttendanceRoster(Object.fromEntries((data || []).map((row: any) => [row.student_id, row])))
        setAttendanceRosterLoading(false)
      })
    return () => { active = false }
  }, [selectedAttendanceSessionId, activeAdminPage])

  useEffect(() => {
    if (!supabase || !currentUser) {
      setAnnouncements([])
      return
    }
    let active = true
    setAnnouncementsLoading(true)
    setAnnouncementsNotice('')
    supabase.from('announcements').select('id, title, message, is_published, created_at, updated_at')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return
        if (error) setAnnouncementsNotice('Announcements could not be loaded. ' + error.message)
        else setAnnouncements(data || [])
        setAnnouncementsLoading(false)
      })
    return () => { active = false }
  }, [currentUser?.id, userRole])

  useEffect(() => {
    if (!supabase || !currentUser) {
      setNotifications([])
      return
    }
    let active = true
    setNotificationsLoading(true)
    setNotificationsNotice('')
    supabase.from('notifications').select('id, title, message, type, is_read, created_at')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (!active) return
        if (error) setNotificationsNotice('Notifications could not be loaded. Please try again.')
        else setNotifications(data || [])
        setNotificationsLoading(false)
      })
    return () => { active = false }
  }, [currentUser?.id, userRole])

  useEffect(() => {
    if (!supabase || !currentUser || !selectedCourse?.id) {
      setLessons([])
      return
    }
    const client = supabase
    let active = true
    async function loadLessons() {
      setLessonsLoading(true)
      setLessonsNotice('')
      try {
        const { data, error } = await client.from('lessons')
          .select('id, title, description, content, video_url, pdf_url, sort_order')
          .eq('course_id', selectedCourse.id)
          .eq('is_published', true)
          .order('sort_order', { ascending: true })
        if (error) throw error
        if (active) setLessons(data || [])
      } catch (error) {
        if (active) setLessonsNotice(error instanceof Error ? error.message : 'Could not load course lessons.')
      } finally {
        if (active) setLessonsLoading(false)
      }
    }
    loadLessons()
    return () => { active = false }
  }, [currentUser?.id, selectedCourse?.id])

  useEffect(() => {
    if (!supabase || !currentUser) {
      setLessonProgress({})
      setCourseLearningLessons([])
      return
    }
    const client = supabase
    let active = true
    async function loadLearningProgress() {
      const courseIds = myCourses.filter((course: any) => canOpenEnrolledCourse(course.enrollmentStatus)).map((course: any) => course.id)
      if (!courseIds.length) {
        setCourseLearningLessons([])
        setLessonProgress({})
        return
      }
      const [lessonsResult, progressResult] = await Promise.all([
        client.from('lessons').select('id, course_id, title').in('course_id', courseIds).eq('is_published', true),
        client.from('student_lesson_progress').select('lesson_id, is_completed, completed_at, last_opened_at').eq('student_id', currentUser.id),
      ])
      if (!active) return
      if (lessonsResult.error) setLessonProgressNotice('Learning progress could not be loaded: ' + lessonsResult.error.message)
      else setCourseLearningLessons(lessonsResult.data || [])
      if (progressResult.error) setLessonProgressNotice('Learning progress could not be loaded: ' + progressResult.error.message)
      else setLessonProgress(Object.fromEntries((progressResult.data || []).map((row: any) => [row.lesson_id, row])))
    }
    loadLearningProgress().catch(error => {
      if (active) setLessonProgressNotice(error instanceof Error ? error.message : 'Learning progress could not be loaded.')
    })
    return () => { active = false }
  }, [currentUser?.id, myCourses])

  async function markLessonCompleted(lesson: any) {
    if (!supabase || !currentUser || !lesson?.id) return
    setLessonProgressBusyId(lesson.id)
    setLessonProgressNotice('')
    const alreadyCompleted = Boolean(lessonProgress[lesson.id]?.is_completed)
    const values = {
      student_id: currentUser.id,
      lesson_id: lesson.id,
      is_completed: !alreadyCompleted,
      completed_at: alreadyCompleted ? null : new Date().toISOString(),
      last_opened_at: new Date().toISOString(),
    }
    const { error } = await supabase.from('student_lesson_progress').upsert(values, { onConflict: 'student_id,lesson_id' })
    if (error) setLessonProgressNotice(error.message)
    else setLessonProgress(current => ({ ...current, [lesson.id]: values }))
    setLessonProgressBusyId(null)
  }

  function startEditClass(item: any) {
    setEditingClassId(item.id)
    setClassTitle(item.title || '')
    setClassDescription(item.description || '')
    setClassCourseId(item.course_id || '')
    setClassScheduledAt(item.scheduled_at ? new Date(item.scheduled_at).toISOString().slice(0, 16) : '')
    setClassMeetingUrl(item.meeting_url || '')
    setClassPublished(Boolean(item.is_published))
    setClassSessionsAdminNotice('Editing: ' + item.title)
  }

  function resetClassForm() {
    setEditingClassId(null)
    setClassTitle('')
    setClassDescription('')
    setClassCourseId('')
    setClassScheduledAt('')
    setClassMeetingUrl('')
    setClassPublished(true)
  }

  async function saveClassSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !['admin', 'super_admin'].includes(userRole)) return
    setClassBusy(true)
    setClassSessionsAdminNotice('')
    try {
      const values = {
        title: classTitle.trim(),
        description: classDescription.trim() || null,
        course_id: classCourseId || null,
        scheduled_at: new Date(classScheduledAt).toISOString(),
        meeting_url: classMeetingUrl.trim() || null,
        is_published: classPublished,
      }
      const result = editingClassId
        ? await supabase.from('class_sessions').update(values).eq('id', editingClassId)
        : await supabase.from('class_sessions').insert(values)
      if (result.error) throw result.error
      const { data, error } = await supabase.from('class_sessions')
        .select('id, course_id, title, description, scheduled_at, meeting_url, is_published, courses(title)')
        .order('scheduled_at', { ascending: true })
      if (error) throw error
      setAdminClassSessions(data || [])
      setClassSessionsAdminNotice(editingClassId ? 'Class updated successfully.' : 'Class scheduled successfully.')
      resetClassForm()
    } catch (error) {
      setClassSessionsAdminNotice(error instanceof Error ? error.message : 'Could not save this class.')
    } finally {
      setClassBusy(false)
    }
  }

  async function markStudentAttendance(student: any, status: 'present' | 'absent') {
    if (!supabase || !selectedAttendanceSessionId || !['admin', 'super_admin'].includes(userRole)) return
    const studentId = student.id
    if (!studentId) {
      setAttendanceRosterNotice('This student record does not contain an account ID, so attendance cannot be saved.')
      return
    }
    setAttendanceSavingStudentId(studentId)
    setAttendanceRosterNotice('')
    try {
      const { data, error } = await supabase.from('attendance').upsert({
        session_id: selectedAttendanceSessionId,
        student_id: studentId,
        status,
        marked_at: new Date().toISOString(),
      }, { onConflict: 'session_id,student_id' }).select('id, student_id, status').single()
      if (error) throw error
      setAttendanceRoster(rows => ({ ...rows, [studentId]: data }))
      setAttendanceRosterNotice('Attendance saved for ' + (student.full_name || student.email || 'student') + '.')
    } catch (error) {
      setAttendanceRosterNotice(error instanceof Error ? error.message : 'Could not save attendance.')
    } finally {
      setAttendanceSavingStudentId(null)
    }
  }

  async function toggleClassPublished(item: any) {
    if (!supabase) return
    setClassBusy(true)
    setClassSessionsAdminNotice('')
    try {
      const { error } = await supabase.from('class_sessions').update({ is_published: !item.is_published }).eq('id', item.id)
      if (error) throw error
      setAdminClassSessions(rows => rows.map(row => row.id === item.id ? { ...row, is_published: !item.is_published } : row))
      setClassSessionsAdminNotice(item.is_published ? 'Class hidden from students.' : 'Class published for students.')
    } catch (error) {
      setClassSessionsAdminNotice(error instanceof Error ? error.message : 'Could not update class status.')
    } finally {
      setClassBusy(false)
    }
  }

  async function deleteClassSession(item: any) {
    if (!supabase || !window.confirm('Delete "' + item.title + '"? Attendance records for this class will also be deleted.')) return
    setClassBusy(true)
    setClassSessionsAdminNotice('')
    try {
      const { error } = await supabase.from('class_sessions').delete().eq('id', item.id)
      if (error) throw error
      setAdminClassSessions(rows => rows.filter(row => row.id !== item.id))
      if (editingClassId === item.id) resetClassForm()
      setClassSessionsAdminNotice('Class deleted.')
    } catch (error) {
      setClassSessionsAdminNotice(error instanceof Error ? error.message : 'Could not delete this class.')
    } finally {
      setClassBusy(false)
    }
  }

  async function requestEnrollment(course: any) {
    if (!supabase || !currentUser) return
    if (myCourses.some((item: any) => item.id === course.id)) {
      setEnrollmentRequestNotice('You have already requested or joined this course.')
      return
    }
    setEnrollmentBusyCourseId(course.id)
    setEnrollmentRequestNotice('')
    try {
      const { error } = await supabase.from('enrollments').insert({
        student_id: currentUser.id,
        course_id: course.id,
        status: 'pending',
      })
      if (error) throw error
      setMyCourses((items: any[]) => [...items, { ...course, enrollmentStatus: 'pending' }])
      setEnrollmentRequestNotice('Your enrollment request has been sent. The academy will review it soon.')
    } catch (error) {
      const message = typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : 'Could not submit your request. Please try again.'
      setEnrollmentRequestNotice(message)
    } finally {
      setEnrollmentBusyCourseId(null)
    }
  }

  async function refreshEnrollments() {
    if (!supabase) return
    setEnrollmentsLoading(true)
    setEnrollmentsNotice('')
    const { data, error } = await supabase.rpc('get_academy_enrollments')
    if (error) setEnrollmentsNotice(error.message)
    else setAcademyEnrollments(data || [])
    setEnrollmentsLoading(false)
  }

  async function updateEnrollmentStatus(enrollment: any, status: string) {
    if (!supabase) return
    setEnrollmentActionId(enrollment.enrollment_id)
    setEnrollmentsNotice('')
    try {
      const { error } = await supabase.from('enrollments')
        .update({ status })
        .eq('id', enrollment.enrollment_id)
      if (error) throw error
      setAcademyEnrollments(rows => rows.map(row => row.enrollment_id === enrollment.enrollment_id ? { ...row, status } : row))
      setEnrollmentsNotice('Enrollment status updated successfully.')
    } catch (error) {
      const message = typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : error instanceof Error ? error.message : 'Could not update this enrollment.'
      setEnrollmentsNotice(message)
    } finally {
      setEnrollmentActionId(null)
    }
  }

  async function removeEnrollment(enrollment: any) {
    if (!supabase || !window.confirm('Remove this student from "' + (enrollment.course_title || 'this course') + '"? This cannot be undone.')) return
    setEnrollmentActionId(enrollment.enrollment_id)
    setEnrollmentsNotice('')
    try {
      const { error } = await supabase.from('enrollments').delete().eq('id', enrollment.enrollment_id)
      if (error) throw error
      setAcademyEnrollments(rows => rows.filter(row => row.enrollment_id !== enrollment.enrollment_id))
      setEnrollmentsNotice('Enrollment removed successfully.')
    } catch (error) {
      setEnrollmentsNotice(error instanceof Error ? error.message : 'Could not remove this enrollment.')
    } finally {
      setEnrollmentActionId(null)
    }
  }

  function startEditAnnouncement(item: any) {
    setEditingAnnouncementId(item.id)
    setAnnouncementTitle(item.title || '')
    setAnnouncementMessage(item.message || '')
    setAnnouncementPublished(Boolean(item.is_published))
    setAnnouncementsNotice('Editing announcement: ' + item.title)
  }

  async function saveAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !['admin', 'super_admin'].includes(userRole)) return
    setAnnouncementBusy(true)
    setAnnouncementsNotice('')
    try {
      const values = {
        title: announcementTitle.trim(),
        message: announcementMessage.trim(),
        is_published: announcementPublished,
        updated_at: new Date().toISOString(),
      }
      const result = editingAnnouncementId
        ? await supabase.from('announcements').update(values).eq('id', editingAnnouncementId)
        : await supabase.from('announcements').insert({ ...values, created_by: currentUser.id })
      if (result.error) throw result.error
      const { data, error } = await supabase.from('announcements')
        .select('id, title, message, is_published, created_at, updated_at')
        .order('created_at', { ascending: false })
      if (error) throw error
      setAnnouncements(data || [])
      setAnnouncementTitle('')
      setAnnouncementMessage('')
      setAnnouncementPublished(true)
      setEditingAnnouncementId(null)
      setAnnouncementsNotice(editingAnnouncementId ? 'Announcement updated successfully.' : announcementPublished ? 'Announcement published. Students have been notified.' : 'Announcement saved as a draft.')
    } catch (error) {
      setAnnouncementsNotice(error instanceof Error ? error.message : 'Could not save this announcement.')
    } finally {
      setAnnouncementBusy(false)
    }
  }

  async function toggleAnnouncementPublished(item: any) {
    if (!supabase) return
    setAnnouncementBusy(true)
    setAnnouncementsNotice('')
    try {
      const { error } = await supabase.from('announcements')
        .update({ is_published: !item.is_published, updated_at: new Date().toISOString() })
        .eq('id', item.id)
      if (error) throw error
      const { data, error: loadError } = await supabase.from('announcements')
        .select('id, title, message, is_published, created_at, updated_at')
        .order('created_at', { ascending: false })
      if (loadError) throw loadError
      setAnnouncements(data || [])
      setAnnouncementsNotice(item.is_published ? 'Announcement unpublished.' : 'Announcement published. Students have been notified.')
    } catch (error) {
      setAnnouncementsNotice(error instanceof Error ? error.message : 'Could not change announcement status.')
    } finally {
      setAnnouncementBusy(false)
    }
  }

  async function deleteAnnouncement(item: any) {
    if (!supabase || !window.confirm('Delete the announcement "' + item.title + '"? This cannot be undone.')) return
    setAnnouncementBusy(true)
    setAnnouncementsNotice('')
    try {
      const { error } = await supabase.from('announcements').delete().eq('id', item.id)
      if (error) throw error
      setAnnouncements(rows => rows.filter(row => row.id !== item.id))
      if (editingAnnouncementId === item.id) {
        setEditingAnnouncementId(null)
        setAnnouncementTitle('')
        setAnnouncementMessage('')
      }
      setAnnouncementsNotice('Announcement deleted.')
    } catch (error) {
      setAnnouncementsNotice(error instanceof Error ? error.message : 'Could not delete this announcement.')
    } finally {
      setAnnouncementBusy(false)
    }
  }

  async function markNotificationRead(notification: any) {
    if (!supabase || !currentUser || notification.is_read) return
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', notification.id).eq('user_id', currentUser.id)
    if (error) {
      setNotificationsNotice('Could not update this notification. Please try again.')
      return
    }
    setNotifications(rows => rows.map(row => row.id === notification.id ? { ...row, is_read: true } : row))
  }

  async function inviteTeacher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !['admin', 'super_admin'].includes(userRole)) return
    setTeacherInviteBusy(true)
    setTeachersNotice('')
    try {
      const { data, error } = await supabase.functions.invoke('invite-teacher', {
        body: { full_name: teacherName.trim(), email: teacherEmail.trim(), phone: teacherPhone.trim() || null },
      })
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      setTeachersNotice('Teacher invitation sent successfully. Ask the teacher to check their email.')
      setTeacherName('')
      setTeacherEmail('')
      setTeacherPhone('')
      setShowAddTeacher(false)
      const { data: rows, error: loadError } = await supabase.rpc('get_academy_teachers')
      if (loadError) throw loadError
      setAcademyTeachers(rows || [])
    } catch (error) {
      setTeachersNotice(error instanceof Error ? error.message : 'Could not invite this teacher. Please try again.')
    } finally {
      setTeacherInviteBusy(false)
    }
  }

  async function changeAccountPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !currentUser) return
    if (accountNewPassword.length < 6) {
      setProfileNotice('Use at least 6 characters for your new password.')
      return
    }
    if (accountNewPassword !== accountConfirmPassword) {
      setProfileNotice('The new passwords do not match.')
      return
    }
    setPasswordBusy(true)
    setProfileNotice('')
    try {
      const { error } = await supabase.auth.updateUser({ password: accountNewPassword })
      if (error) throw error
      setAccountNewPassword('')
      setAccountConfirmPassword('')
      setShowPasswordForm(false)
      setProfileNotice('Your password has been changed successfully.')
    } catch (error) {
      setProfileNotice(error instanceof Error ? error.message : 'Could not change your password. Please try again.')
    } finally {
      setPasswordBusy(false)
    }
  }

  async function uploadProfilePhoto(event: any) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!supabase || !currentUser || !file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProfileNotice('Choose a JPG, PNG or WebP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileNotice('The photo must be 5 MB or smaller.')
      return
    }
    setAvatarBusy(true)
    setProfileNotice('')
    try {
      const path = currentUser.id + '/avatar'
      const { error: uploadError } = await supabase.storage.from('profile-photos').upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' })
      if (uploadError) throw uploadError
      const { data } = supabase.storage.from('profile-photos').getPublicUrl(path)
      const avatarUrl = data.publicUrl + '?t=' + Date.now()
      const { error: profileError } = await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', currentUser.id)
      if (profileError) throw profileError
      setProfileAvatarUrl(avatarUrl)
      setProfileNotice('Profile photo updated successfully.')
    } catch (error) {
      setProfileNotice(error instanceof Error ? error.message : 'Could not upload your photo.')
    } finally { setAvatarBusy(false) }
  }

  async function removeProfilePhoto() {
    if (!supabase || !currentUser) return
    setAvatarBusy(true)
    setProfileNotice('')
    try {
      const { error: storageError } = await supabase.storage.from('profile-photos').remove([currentUser.id + '/avatar'])
      if (storageError) throw storageError
      const { error: profileError } = await supabase.from('profiles').update({ avatar_url: null }).eq('id', currentUser.id)
      if (profileError) throw profileError
      setProfileAvatarUrl('')
      setProfileNotice('Profile photo removed.')
    } catch (error) {
      setProfileNotice(error instanceof Error ? error.message : 'Could not remove your photo.')
    } finally { setAvatarBusy(false) }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !currentUser) return
    setProfileBusy(true)
    setProfileNotice('')
    try {
      const { error } = await supabase.from('profiles').update({ full_name: profileName.trim(), phone: profilePhone.trim() || null }).eq('id', currentUser.id)
      if (error) throw error
      await supabase.auth.updateUser({ data: { full_name: profileName.trim() } })
      setCurrentUser((user: any) => user ? { ...user, user_metadata: { ...user.user_metadata, full_name: profileName.trim() } } : user)
      setProfileEditing(false)
      setProfileNotice('Your profile has been updated.')
    } catch (error) {
      setProfileNotice(error instanceof Error ? error.message : 'Could not save profile. Please try again.')
    } finally { setProfileBusy(false) }
  }
  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole) || !adminCourseId) {
      setAdminLessons([])
      return
    }
    let active = true
    supabase.from('lessons').select('id, title, description, content, video_url, pdf_url, sort_order, is_published')
      .eq('course_id', adminCourseId).order('sort_order', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return
        if (error) setAdminNotice(error.message)
        else setAdminLessons(data || [])
      })
    return () => { active = false }
  }, [userRole, adminCourseId])

  function startEditCourse(course: any) {
    setEditingCourseId(course.id)
    setCourseTitle(course.title || '')
    setCourseDescription(course.description || '')
    setCourseActive(Boolean(course.is_active))
    setAdminNotice('Editing course: ' + course.title)
  }

  async function saveCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setAdminBusy(true)
    setAdminNotice('')
    try {
      const values = { title: courseTitle.trim(), description: courseDescription.trim() || null, is_active: courseActive }
      const result = editingCourseId
        ? await supabase.from('courses').update(values).eq('id', editingCourseId)
        : await supabase.from('courses').insert(values)
      if (result.error) throw result.error
      const { data, error } = await supabase.from('courses').select('id, title, description, is_active').order('title')
      if (error) throw error
      setAdminCourses(data || [])
      setPublicCourses((data || []).filter((course: any) => course.is_active))
      setCourseTitle('')
      setCourseDescription('')
      setCourseActive(true)
      setEditingCourseId(null)
      setAdminNotice(editingCourseId ? 'Course updated successfully.' : 'Course created successfully.')
    } catch (error) {
      setAdminNotice(error instanceof Error ? error.message : 'Could not save course.')
    } finally {
      setAdminBusy(false)
    }
  }

  async function toggleCourseActive(course: any) {
    if (!supabase) return
    setAdminBusy(true)
    setAdminNotice('')
    try {
      const { error } = await supabase.from('courses').update({ is_active: !course.is_active }).eq('id', course.id)
      if (error) throw error
      const { data, error: loadError } = await supabase.from('courses').select('id, title, description, is_active').order('title')
      if (loadError) throw loadError
      setAdminCourses(data || [])
      setPublicCourses((data || []).filter((item: any) => item.is_active))
      setAdminNotice(course.is_active ? 'Course deactivated; it is hidden from the public website.' : 'Course activated; it is now visible on the public website.')
    } catch (error) {
      setAdminNotice(error instanceof Error ? error.message : 'Could not change course status.')
    } finally {
      setAdminBusy(false)
    }
  }

  async function deleteCourse(course: any) {
    if (!supabase || !window.confirm('Delete "' + course.title + '"? This may also delete its lessons and cannot be undone.')) return
    setAdminBusy(true)
    setAdminNotice('')
    try {
      const { error } = await supabase.from('courses').delete().eq('id', course.id)
      if (error) throw error
      const { data, error: loadError } = await supabase.from('courses').select('id, title, description, is_active').order('title')
      if (loadError) throw loadError
      setAdminCourses(data || [])
      setPublicCourses((data || []).filter((item: any) => item.is_active))
      if (adminCourseId === course.id) setAdminCourseId(data?.[0]?.id || '')
      setAdminNotice('Course deleted successfully.')
    } catch (error) {
      setAdminNotice(error instanceof Error ? error.message : 'Could not delete course. Check whether it has enrolments.')
    } finally {
      setAdminBusy(false)
    }
  }

  function startEditLesson(lesson: any) {
    setEditingLessonId(lesson.id)
    setLessonTitle(lesson.title || '')
    setLessonDescription(lesson.description || '')
    setLessonContent(lesson.content || '')
    setLessonVideoUrl(lesson.video_url || '')
    setLessonPdfUrl(lesson.pdf_url || '')
    setLessonOrder(String(lesson.sort_order ?? 0))
    setLessonPublished(Boolean(lesson.is_published))
    setAdminNotice('Editing lesson: ' + lesson.title)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveLessonChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !editingLessonId) return
    setAdminBusy(true)
    setAdminNotice('')
    try {
      const { error } = await supabase.from('lessons').update({
        title: lessonTitle.trim(), description: lessonDescription.trim() || null,
        content: lessonContent.trim() || null, video_url: lessonVideoUrl.trim() || null,
        pdf_url: lessonPdfUrl.trim() || null, sort_order: Math.max(0, Number(lessonOrder) || 0),
        is_published: lessonPublished,
      }).eq('id', editingLessonId)
      if (error) throw error
      setAdminNotice('Lesson updated successfully.')
      setEditingLessonId(null)
      setLessonTitle(''); setLessonDescription(''); setLessonContent('')
      setLessonVideoUrl(''); setLessonPdfUrl(''); setLessonOrder('1'); setLessonPublished(true)
      const { data } = await supabase.from('lessons').select('id, title, description, content, video_url, pdf_url, sort_order, is_published').eq('course_id', adminCourseId).order('sort_order', { ascending: true })
      setAdminLessons(data || [])
    } catch (error) { setAdminNotice(error instanceof Error ? error.message : 'Could not update lesson.') }
    finally { setAdminBusy(false) }
  }

  async function deleteLesson(lesson: any) {
    if (!supabase || !window.confirm('Delete "' + lesson.title + '"? This cannot be undone.')) return
    setAdminBusy(true)
    setAdminNotice('')
    try {
      const { error } = await supabase.from('lessons').delete().eq('id', lesson.id)
      if (error) throw error
      setAdminLessons(items => items.filter(item => item.id !== lesson.id))
      setAdminNotice('Lesson deleted successfully.')
    } catch (error) { setAdminNotice(error instanceof Error ? error.message : 'Could not delete lesson.') }
    finally { setAdminBusy(false) }
  }

  async function toggleLessonPublished(lesson: any) {
    if (!supabase) return
    setAdminBusy(true)
    setAdminNotice('')
    try {
      const { error } = await supabase.from('lessons').update({ is_published: !lesson.is_published }).eq('id', lesson.id)
      if (error) throw error
      setAdminLessons(items => items.map(item => item.id === lesson.id ? { ...item, is_published: !lesson.is_published } : item))
      setAdminNotice(lesson.is_published ? 'Lesson unpublished.' : 'Lesson published.')
    } catch (error) { setAdminNotice(error instanceof Error ? error.message : 'Could not change publish status.') }
    finally { setAdminBusy(false) }
  }

  async function createLesson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !adminCourseId) return
    setAdminBusy(true)
    setAdminNotice('')
    try {
      const { error } = await supabase.from('lessons').insert({
        course_id: adminCourseId,
        title: lessonTitle.trim(),
        description: lessonDescription.trim() || null,
        content: lessonContent.trim() || null,
        video_url: lessonVideoUrl.trim() || null,
        pdf_url: lessonPdfUrl.trim() || null,
        sort_order: Math.max(0, Number(lessonOrder) || 0),
        is_published: lessonPublished,
      })
      if (error) throw error
      setAdminNotice('Lesson created successfully.')
      setEditingLessonId(null)
      const { data: refreshedLessons } = await supabase.from('lessons').select('id, title, description, content, video_url, pdf_url, sort_order, is_published').eq('course_id', adminCourseId).order('sort_order', { ascending: true })
      setAdminLessons(refreshedLessons || [])
      setLessonTitle('')
      setLessonDescription('')
      setLessonContent('')
      setLessonVideoUrl('')
      setLessonPdfUrl('')
      setLessonOrder(String(Number(lessonOrder) + 1))
    } catch (error) {
      setAdminNotice(error instanceof Error ? error.message : 'Could not create lesson.')
    } finally {
      setAdminBusy(false)
    }
  }

  async function sendPasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return setNotice('Database connection is not configured.')
    setBusy(true)
    setNotice('')
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin,
      })
      if (error) throw error
      setNotice('Password reset email sent. Open the link in your email to choose a new password.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not send the reset email. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function saveNewPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return setNotice('Database connection is not configured.')
    setBusy(true)
    setNotice('')
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      setNotice('Your password has been changed. You can now sign in with your new password.')
      setRecoveryMode(false)
      setForgotMode(false)
      setIsRegister(false)
      setNewPassword('')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not update password. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) {
      setNotice('The database connection is not configured. Please contact the academy administrator.')
      return
    }
    setBusy(true)
    setNotice('')
    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() } },
        })
        if (error) throw error
        setNotice(data.session
          ? 'Your account has been created successfully. You can now sign in.'
          : 'Registration received! Please check your email and confirm your account before signing in.')
        setIsRegister(false)
        setPassword('')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (error) throw error
        setNotice('Signed in successfully. Opening your student dashboard…')
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!supabase || !['admin', 'super_admin'].includes(userRole) || activeAdminPage !== 'recordings') return
    let active = true
    setRecordingsLoading(true)
    setRecordingsNotice('')
    supabase.from('recorded_classes').select('*, courses(title)').order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return
        if (error) setRecordingsNotice(error.message)
        else setRecordings(data || [])
        setRecordingsLoading(false)
      })
    return () => { active = false }
  }, [userRole, activeAdminPage])

  function resetRecordingForm() {
    setEditingRecordingId(null)
    setRecordingTitle('')
    setRecordingDescription('')
    setRecordingSource('upload')
    setRecordingVideoUrl('')
    setRecordingPdfUrl('')
    setRecordingCategory('')
    setRecordingCourseId('')
    setRecordingPublished(true)
    setRecordingFile(null)
  }

  function startEditRecording(item: any) {
    setEditingRecordingId(item.id)
    setRecordingTitle(item.title || '')
    setRecordingDescription(item.description || '')
    setRecordingSource(item.source_type || 'upload')
    setRecordingVideoUrl(item.video_url || '')
    setRecordingPdfUrl(item.pdf_url || '')
    setRecordingCategory(item.category || '')
    setRecordingCourseId(item.course_id || '')
    setRecordingPublished(Boolean(item.is_published))
    setRecordingFile(null)
    setRecordingsNotice('Editing: ' + item.title)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveRecording(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !['admin', 'super_admin'].includes(userRole)) return
    setRecordingBusy(true)
    setRecordingsNotice('')
    let uploadedPath: string | null = null
    try {
      let storagePath: string | null = null
      if (recordingSource === 'upload') {
        if (!editingRecordingId && !recordingFile) throw new Error('Please choose a video file to upload.')
        if (recordingFile) {
          if (!recordingFile.type.startsWith('video/')) throw new Error('Please select a valid video file.')
          const safeName = recordingFile.name.replace(/[^a-zA-Z0-9._-]/g, '-')
          storagePath = currentUser.id + '/' + crypto.randomUUID() + '-' + safeName
          const upload = await supabase.storage.from('recorded-class-videos').upload(storagePath, recordingFile, { contentType: recordingFile.type, upsert: false })
          if (upload.error) throw upload.error
          uploadedPath = storagePath
        } else {
          storagePath = recordings.find(item => item.id === editingRecordingId)?.storage_path || null
        }
      }
      if (recordingSource === 'youtube' && !recordingVideoUrl.trim()) throw new Error('Please enter a YouTube video URL.')
      const values: any = {
        title: recordingTitle.trim(),
        description: recordingDescription.trim() || null,
        source_type: recordingSource,
        video_url: recordingSource === 'youtube' ? recordingVideoUrl.trim() : null,
        storage_path: recordingSource === 'upload' ? storagePath : null,
        pdf_url: recordingPdfUrl.trim() || null,
        category: recordingCategory.trim() || null,
        course_id: recordingCourseId || null,
        is_published: recordingPublished,
        created_by: currentUser.id,
      }
      const result = editingRecordingId
        ? await supabase.from('recorded_classes').update(values).eq('id', editingRecordingId)
        : await supabase.from('recorded_classes').insert(values)
      if (result.error) throw result.error
      const refreshed = await supabase.from('recorded_classes').select('*, courses(title)').order('created_at', { ascending: false })
      if (refreshed.error) throw refreshed.error
      setRecordings(refreshed.data || [])
      setRecordingsNotice(editingRecordingId ? 'Recorded class updated successfully.' : 'Recorded class added successfully.')
      resetRecordingForm()
    } catch (error) {
      if (uploadedPath) await supabase.storage.from('recorded-class-videos').remove([uploadedPath])
      setRecordingsNotice((error as any)?.message || (error as any)?.details || (error as any)?.hint || 'Could not save this recorded class.')
    } finally {
      setRecordingBusy(false)
    }
  }

  async function toggleRecordingPublished(item: any) {
    if (!supabase) return
    setRecordingBusy(true)
    const { error } = await supabase.from('recorded_classes').update({ is_published: !item.is_published }).eq('id', item.id)
    if (error) setRecordingsNotice(error.message)
    else {
      setRecordings(current => current.map(row => row.id === item.id ? { ...row, is_published: !item.is_published } : row))
      setRecordingsNotice(item.is_published ? 'Recording hidden from students.' : 'Recording published for students.')
    }
    setRecordingBusy(false)
  }

  async function deleteRecording(item: any) {
    if (!supabase || !window.confirm('Delete this recorded class permanently?')) return
    setRecordingBusy(true)
    const { error } = await supabase.from('recorded_classes').delete().eq('id', item.id)
    if (error) setRecordingsNotice(error.message)
    else {
      if (item.storage_path) await supabase.storage.from('recorded-class-videos').remove([item.storage_path])
      setRecordings(current => current.filter(row => row.id !== item.id))
      setRecordingsNotice('Recorded class deleted.')
    }
    setRecordingBusy(false)
  }

  useEffect(() => {
    if (!supabase || !currentUser || ['admin', 'super_admin'].includes(userRole)) return
    let active = true
    setStudentRecordingsLoading(true)
    setStudentRecordingsNotice('')
    Promise.all([
      supabase.from('recorded_classes').select('id, title, description, source_type, video_url, storage_path, pdf_url, category, course_id, courses(title), created_at').eq('is_published', true).order('created_at', { ascending: false }),
      supabase.from('recorded_class_progress').select('recorded_class_id, watched_seconds, completed').eq('student_id', currentUser.id),
    ]).then(([recordingsResult, progressResult]) => {
      if (!active) return
      if (recordingsResult.error) setStudentRecordingsNotice(recordingsResult.error.message)
      else setStudentRecordings(recordingsResult.data || [])
      if (progressResult.error) setStudentRecordingsNotice(current => current || progressResult.error.message)
      else setStudentRecordingProgress(Object.fromEntries((progressResult.data || []).map((row: any) => [row.recorded_class_id, row])))
      setStudentRecordingsLoading(false)
    })
    return () => { active = false }
  }, [currentUser?.id, userRole])

  function getYouTubeEmbedUrl(url: string) {
    try {
      const parsed = new URL(url)
      const host = parsed.hostname.replace(/^www\./, '')
      let videoId = ''
      if (host === 'youtu.be') videoId = parsed.pathname.slice(1)
      else if (host.endsWith('youtube.com')) videoId = parsed.searchParams.get('v') || parsed.pathname.split('/').filter(Boolean).pop() || ''
      return videoId ? 'https://www.youtube-nocookie.com/embed/' + videoId : ''
    } catch { return '' }
  }

  async function openRecordedClass(item: any) {
    if (!supabase) return
    setActiveRecording(item)
    setActiveRecordingUrl('')
    setRecordingPlayerLoading(true)
    setRecordingPlaybackRate(1)
    if (item.source_type === 'youtube') {
      const embedUrl = getYouTubeEmbedUrl(item.video_url || '')
      if (!embedUrl) setStudentRecordingsNotice('This YouTube link is not recognised. Please contact the academy.')
      else setActiveRecordingUrl(embedUrl)
      setRecordingPlayerLoading(false)
      return
    }
    const { data, error } = await supabase.storage.from('recorded-class-videos').createSignedUrl(item.storage_path, 3600)
    if (error) setStudentRecordingsNotice(error.message)
    else setActiveRecordingUrl(data.signedUrl)
    setRecordingPlayerLoading(false)
  }

  async function saveRecordingProgress(item: any, seconds: number, completed = false) {
    if (!supabase || !currentUser || !item?.id || !Number.isFinite(seconds)) return
    const watched = Math.max(0, Math.floor(seconds))
    const { error } = await supabase.from('recorded_class_progress').upsert({
      student_id: currentUser.id,
      recorded_class_id: item.id,
      watched_seconds: watched,
      completed,
    }, { onConflict: 'student_id,recorded_class_id' })
    if (!error) setStudentRecordingProgress(current => ({ ...current, [item.id]: { recorded_class_id: item.id, watched_seconds: watched, completed } }))
  }

  if (currentUser) {
    const studentName = currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'Student'
    return (
      <div className="dashboard-shell">
        <header className="dashboard-header">
          <a className="brand" href="#" aria-label="Islamic Academy dashboard">
            <span className="brand-mark"><MoonStar size={25} /></span>
            <span><strong>Islamic Academy</strong><small>{['admin', 'super_admin'].includes(userRole) ? 'ADMIN PORTAL' : 'STUDENT PORTAL'}</small></span>
          </a>
          <button className="dashboard-logout" onClick={async () => { await supabase?.auth.signOut(); setCurrentUser(null) }}>Sign out <ArrowRight size={15} /></button>
        </header>
        <main className="dashboard-main">
          {['admin', 'super_admin'].includes(userRole) && <div className="admin-page-topbar">
            {activeAdminPage === 'dashboard' ? <button type="button" className="admin-submit-button" onClick={() => setActiveAdminPage('admin-home')}>Admin Control <ArrowRight size={15} /></button> : <button type="button" className="admin-back-button" onClick={() => setActiveAdminPage(activeAdminPage === 'admin-home' ? 'dashboard' : 'admin-home')}>← {activeAdminPage === 'admin-home' ? 'Back to Dashboard' : 'Back to Admin Control'}</button>}
          </div>}
          {activeAdminPage === 'admin-home' && ['admin', 'super_admin'].includes(userRole) && <section className="admin-control-page">
            <div className="section-kicker">CONTROL CENTRE</div>
            <h1>Admin Control</h1>
            <p>Manage your academy from one place. Choose a section to open its own workspace.</p>
            <div className="admin-control-grid">
              {[
                ['courses', 'Manage Courses', 'Create, edit and publish academy courses.', <BookOpen size={23} />],
                ['lessons', 'Manage Lessons', 'Add lesson content, videos and PDFs.', <BookMarked size={23} />],
                ['students', 'Manage Students', 'View and manage student accounts.', <Users size={23} />],
                ['teachers', 'Manage Teachers', 'Manage academy teacher accounts.', <GraduationCap size={23} />],
                ['enrollments', 'Manage Enrollments', 'Review student course registrations.', <ShieldCheck size={23} />],
                ['classes', 'Manage Classes', 'Schedule online classes and manage meeting details.', <CalendarDays size={23} />],
                ['recordings', 'Recorded Classes', 'Upload videos and share recorded lessons with students.', <PlayCircle size={23} />],
                ['announcements', 'Manage Announcements', 'Publish important updates for all students.', <Bell size={23} />],
                ['settings', 'Academy Settings', 'Configure academy information and preferences.', <Sparkles size={23} />],
                ['dashboard', 'Dashboard Statistics', 'Return to your academy overview.', <CalendarDays size={23} />],
              ].map(([page, label, description, icon]) => <button type="button" className="admin-control-card" key={String(page)} onClick={() => setActiveAdminPage(String(page))}><span className="admin-control-card-icon">{icon}</span><strong>{label}</strong><small>{description}</small><span className="admin-card-arrow">Open section →</span></button>)}
            </div>
          </section>}
          {activeAdminPage !== 'admin-home' && activeAdminPage !== 'dashboard' && ['admin', 'super_admin'].includes(userRole) && <div className="admin-subpage-heading"><div className="section-kicker">ADMIN WORKSPACE</div><h1>{({ courses: 'Manage Courses', lessons: 'Manage Lessons', students: 'Manage Students', teachers: 'Manage Teachers', enrollments: 'Manage Enrollments', settings: 'Academy Settings', announcements: 'Manage Announcements', classes: 'Manage Classes' } as Record<string, string>)[activeAdminPage]}</h1><p>Work on this section independently. Use Back to Admin Control to return to all options.</p></div>}
          {['admin', 'super_admin'].includes(userRole) && <section className="admin-dashboard" style={{ display: activeAdminPage === "dashboard" ? "block" : "none" }}>
            <div className="admin-dashboard-heading">
              <div><div className="section-kicker">AT A GLANCE</div><h2>Academy Dashboard</h2><p>Live overview of your academy records.</p></div>
              <button type="button" className="admin-stats-refresh" onClick={async () => {
                if (!supabase) return
                setAdminStatsLoading(true); setAdminStatsNotice('')
                const { data, error } = await supabase.rpc('get_admin_dashboard_stats')
                if (error) setAdminStatsNotice(error.message)
                else setAdminStats(data?.[0] || null)
                setAdminStatsLoading(false)
              }} disabled={adminStatsLoading}>{adminStatsLoading ? 'Refreshing…' : 'Refresh stats'}</button>
            </div>
            {adminStatsNotice && <p className="admin-stats-error" role="status">{adminStatsNotice}</p>}
            <div className="admin-stats-grid">
              <article className="admin-stat-card"><span className="admin-stat-icon"><Users size={20}/></span><small>STUDENTS</small><strong>{adminStatsLoading ? '—' : adminStats?.total_students ?? '—'}</strong></article>
              <article className="admin-stat-card"><span className="admin-stat-icon"><GraduationCap size={20}/></span><small>TEACHERS</small><strong>{adminStatsLoading ? '—' : adminStats?.total_teachers ?? '—'}</strong></article>
              <article className="admin-stat-card"><span className="admin-stat-icon"><BookOpen size={20}/></span><small>COURSES</small><strong>{adminStatsLoading ? '—' : adminStats?.total_courses ?? '—'}</strong></article>
              <article className="admin-stat-card"><span className="admin-stat-icon"><BookMarked size={20}/></span><small>LESSONS</small><strong>{adminStatsLoading ? '—' : adminStats?.total_lessons ?? '—'}</strong></article>
              <article className="admin-stat-card"><span className="admin-stat-icon"><CalendarDays size={20}/></span><small>PENDING ENROLLMENTS</small><strong>{adminStatsLoading ? '—' : adminStats?.pending_enrollments ?? '—'}</strong></article>
            </div>
          </section>}
          {['admin', 'super_admin'].includes(userRole) && <section className="admin-panel" style={{ display: activeAdminPage === "courses" || activeAdminPage === "lessons" ? "block" : "none" }}>
            <div className="section-kicker">ACADEMY MANAGEMENT</div>
            <h2>Admin Panel</h2>
            <p className="admin-intro">Create, edit, publish and manage lessons for your academy courses.</p>
            <section className="admin-existing-lessons" id="course-management" style={{ display: activeAdminPage === "courses" ? "block" : "none" }}>
              <h3>Manage courses</h3>
              <form className="admin-lesson-form" onSubmit={saveCourse}>
                <label>Course title<input value={courseTitle} onChange={e => setCourseTitle(e.target.value)} required maxLength={160} placeholder="Enter course name" /></label>
                <label>Course description<textarea value={courseDescription} onChange={e => setCourseDescription(e.target.value)} rows={3} maxLength={1000} placeholder="Describe what students will learn..." /></label>
                <label className="admin-publish-toggle"><input type="checkbox" checked={courseActive} onChange={e => setCourseActive(e.target.checked)} /> Show on public website</label>
                <button className="admin-submit-button" type="submit" disabled={adminBusy}>{adminBusy ? 'Saving course…' : editingCourseId ? 'Save course changes' : 'Add course'}</button>
                {editingCourseId && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingCourseId(null); setCourseTitle(''); setCourseDescription(''); setCourseActive(true); setAdminNotice('Course editing cancelled.') }}>Cancel editing</button>}
              </form>
              <div className="admin-existing-lessons">
                {adminCourses.length ? adminCourses.map((course: any) => <article className="admin-existing-lesson" key={course.id}>
                  <div className="admin-existing-info"><strong>{course.title}</strong><span className={course.is_active ? 'lesson-status published' : 'lesson-status unpublished'}>{course.is_active ? 'Active' : 'Hidden'}</span></div>
                  <div className="admin-existing-actions">
                    <button type="button" onClick={() => startEditCourse(course)} disabled={adminBusy}>Edit</button>
                    <button type="button" onClick={() => toggleCourseActive(course)} disabled={adminBusy}>{course.is_active ? 'Deactivate' : 'Activate'}</button>
                    <button type="button" className="delete-lesson-button" onClick={() => deleteCourse(course)} disabled={adminBusy}>Delete</button>
                  </div>
                </article>) : <p className="admin-empty-lessons">No courses have been created yet.</p>}
              </div>
            </section>
            <form className="admin-lesson-form" id="lesson-management" style={{ display: activeAdminPage === "lessons" ? "grid" : "none" }} onSubmit={editingLessonId ? saveLessonChanges : createLesson}>
              <label>Choose course
                <select value={adminCourseId} onChange={e => setAdminCourseId(e.target.value)} required>
                  <option value="">Select a course</option>
                  {adminCourses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
                </select>
              </label>
              <label>Lesson title<input value={lessonTitle} onChange={e => setLessonTitle(e.target.value)} required maxLength={160} placeholder="e.g. Introduction to the lesson" /></label>
              <label>Short description<input value={lessonDescription} onChange={e => setLessonDescription(e.target.value)} maxLength={500} placeholder="A brief lesson summary" /></label>
              <label>Lesson content<textarea value={lessonContent} onChange={e => setLessonContent(e.target.value)} rows={5} placeholder="Write lesson notes or instructions..." /></label>
              <div className="admin-form-grid">
                <label>Video URL (optional)<input type="url" value={lessonVideoUrl} onChange={e => setLessonVideoUrl(e.target.value)} placeholder="https://..." /></label>
                <label>PDF URL (optional)<input type="url" value={lessonPdfUrl} onChange={e => setLessonPdfUrl(e.target.value)} placeholder="https://..." /></label>
              </div>
              <div className="admin-form-bottom">
                <label>Display order<input type="number" min="0" value={lessonOrder} onChange={e => setLessonOrder(e.target.value)} /></label>
                <label className="admin-publish-toggle"><input type="checkbox" checked={lessonPublished} onChange={e => setLessonPublished(e.target.checked)} /> Publish lesson</label>
              </div>
              <button className="admin-submit-button" type="submit" disabled={adminBusy || !adminCourseId}>{adminBusy ? 'Saving lesson…' : editingLessonId ? 'Save changes' : 'Create lesson'}</button>
              {editingLessonId && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingLessonId(null); setLessonTitle(''); setLessonDescription(''); setLessonContent(''); setLessonVideoUrl(''); setLessonPdfUrl(''); setLessonOrder('1'); setLessonPublished(true); setAdminNotice('Edit cancelled.') }}>Cancel editing</button>}
            </form>
            {adminNotice && <p className="admin-notice" role="status">{adminNotice}</p>}
            <div className="admin-existing-lessons" style={{ display: activeAdminPage === "lessons" ? "block" : "none" }}><h3>Manage course lessons</h3>{adminLessons.length ? adminLessons.map((lesson: any) => <article className="admin-existing-lesson" key={lesson.id}><div className="admin-existing-info"><strong>{lesson.sort_order}. {lesson.title}</strong><span className={lesson.is_published ? 'lesson-status published' : 'lesson-status unpublished'}>{lesson.is_published ? 'Published' : 'Draft'}</span></div><div className="admin-existing-actions"><button type="button" onClick={() => startEditLesson(lesson)} disabled={adminBusy}>Edit</button><button type="button" onClick={() => toggleLessonPublished(lesson)} disabled={adminBusy}>{lesson.is_published ? 'Unpublish' : 'Publish'}</button><button type="button" className="delete-lesson-button" onClick={() => deleteLesson(lesson)} disabled={adminBusy}>Delete</button></div></article>) : <p className="admin-empty-lessons">No lessons have been added to this course yet.</p>}</div>
          </section>}
          {activeAdminPage === 'students' && ['admin', 'super_admin'].includes(userRole) && <section className="admin-panel admin-placeholder-page">
            <div className="section-kicker">ACADEMY MANAGEMENT</div>
            <div className="students-heading-row"><div><h2>Registered Students</h2><p className="admin-intro">A complete overview of student accounts registered with the academy.</p></div><span className="students-count">{academyStudents.length} TOTAL</span></div>
            <label className="student-search-label">Search students<input type="search" value={studentSearch} onChange={e => setStudentSearch(e.target.value)} placeholder="Search name, email or phone..." /></label>
            {studentsNotice && <p className="admin-notice" role="status">{studentsNotice}</p>}
            {studentsLoading ? <p className="admin-empty-lessons">Loading student accounts…</p> : (() => {
              const filteredStudents = academyStudents.filter((student: any) => [student.full_name, student.email, student.phone].some(value => String(value || '').toLowerCase().includes(studentSearch.toLowerCase())))
              return <div className="students-table-wrap"><table className="students-table">
                <thead><tr><th>#</th><th>Student name</th><th>Email address</th><th>Phone number</th><th>Registration date</th></tr></thead>
                <tbody>{filteredStudents.map((student: any, index: number) => <tr key={student.id}><td>{String(index + 1).padStart(2, '0')}</td><td><strong>{student.full_name || 'Name not provided'}</strong></td><td>{student.email || '—'}</td><td>{student.phone || 'Not provided'}</td><td>{student.created_at ? new Date(student.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</td></tr>)}
                  {!filteredStudents.length && <tr><td colSpan={5} className="students-empty-cell">{studentSearch ? 'No students match your search.' : 'No student accounts have registered yet.'}</td></tr>}
                </tbody>
              </table></div>
            })()}
          </section>}
          {activeAdminPage === 'teachers' && ['admin', 'super_admin'].includes(userRole) && <section className="admin-panel admin-placeholder-page">
            <div className="section-kicker">ACADEMY MANAGEMENT</div>
            <div className="students-heading-row"><div><h2>Registered Teachers</h2><p className="admin-intro">Invite teachers and manage their academy accounts.</p></div><div className="teacher-heading-actions"><span className="students-count">{academyTeachers.length} TOTAL</span><button type="button" className="admin-submit-button" onClick={() => { setShowAddTeacher(value => !value); setTeachersNotice('') }}>{showAddTeacher ? 'Close form' : '+ Add Teacher'}</button></div></div>
            {showAddTeacher && <form className="admin-lesson-form teacher-invite-form" onSubmit={inviteTeacher}>
              <div className="admin-form-grid">
                <label>Teacher full name<input value={teacherName} onChange={e => setTeacherName(e.target.value)} placeholder="Enter full name" required maxLength={100} /></label>
                <label>Email address<input type="email" value={teacherEmail} onChange={e => setTeacherEmail(e.target.value)} placeholder="teacher@example.com" required /></label>
              </div>
              <label>Phone number (optional)<input type="tel" value={teacherPhone} onChange={e => setTeacherPhone(e.target.value)} placeholder="Enter phone number" maxLength={30} /></label>
              <p className="teacher-invite-help">An invitation email will be sent so the teacher can set their own password.</p>
              <button className="admin-submit-button" type="submit" disabled={teacherInviteBusy}>{teacherInviteBusy ? 'Sending invitation…' : 'Send Teacher Invitation'}</button>
            </form>}
            <label className="student-search-label">Search teachers<input type="search" value={teacherSearch} onChange={e => setTeacherSearch(e.target.value)} placeholder="Search name, email or phone..." /></label>
            {teachersNotice && <p className="admin-notice" role="status">{teachersNotice}</p>}
            {teachersLoading ? <p className="admin-empty-lessons">Loading teacher accounts…</p> : (() => {
              const filteredTeachers = academyTeachers.filter((teacher: any) => [teacher.full_name, teacher.email, teacher.phone].some(value => String(value || '').toLowerCase().includes(teacherSearch.toLowerCase())))
              return <div className="students-table-wrap"><table className="students-table">
                <thead><tr><th>#</th><th>Teacher name</th><th>Email address</th><th>Phone number</th><th>Registration date</th></tr></thead>
                <tbody>{filteredTeachers.map((teacher: any, index: number) => <tr key={teacher.id}><td>{String(index + 1).padStart(2, '0')}</td><td><strong>{teacher.full_name || 'Name not provided'}</strong></td><td>{teacher.email || '—'}</td><td>{teacher.phone || 'Not provided'}</td><td>{teacher.created_at ? new Date(teacher.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</td></tr>)}
                  {!filteredTeachers.length && <tr><td colSpan={5} className="students-empty-cell">{teacherSearch ? 'No teachers match your search.' : 'No teacher accounts have been added yet.'}</td></tr>}
                </tbody>
              </table></div>
            })()}
          </section>}

          {activeAdminPage === 'classes' && ['admin', 'super_admin'].includes(userRole) && <section className="admin-panel announcement-management">
            <div className="section-kicker">LIVE LEARNING</div>
            <h2>Manage Class Schedule</h2>
            <p className="admin-intro">Create online class sessions, add meeting links, and control which classes students can see.</p>
            <form className="admin-lesson-form" onSubmit={saveClassSession}>
              <label>Class title<input value={classTitle} onChange={e => setClassTitle(e.target.value)} required maxLength={160} placeholder="e.g. Seerah Study Circle" /></label>
              <div className="admin-form-grid">
                <label>Course (optional)<select value={classCourseId} onChange={e => setClassCourseId(e.target.value)}><option value="">General academy class</option>{adminCourses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
                <label>Date and time<input type="datetime-local" value={classScheduledAt} onChange={e => setClassScheduledAt(e.target.value)} required /></label>
              </div>
              <label>Class description<textarea value={classDescription} onChange={e => setClassDescription(e.target.value)} rows={3} maxLength={1500} placeholder="Add class details for students..." /></label>
              <label>Meeting link (optional)<input type="url" value={classMeetingUrl} onChange={e => setClassMeetingUrl(e.target.value)} placeholder="https://..." /></label>
              <label className="admin-publish-toggle"><input type="checkbox" checked={classPublished} onChange={e => setClassPublished(e.target.checked)} /> Publish this class for students</label>
              <button className="admin-submit-button" type="submit" disabled={classBusy}>{classBusy ? 'Saving…' : editingClassId ? 'Save class changes' : 'Schedule class'}</button>
              {editingClassId && <button className="admin-cancel-edit" type="button" onClick={() => { resetClassForm(); setClassSessionsAdminNotice('Editing cancelled.') }}>Cancel editing</button>}
            </form>
            {classSessionsAdminNotice && <p className="admin-notice" role="status">{classSessionsAdminNotice}</p>}
            <div className="admin-existing-lessons">
              <h3>All scheduled classes ({adminClassSessions.length})</h3>
              {classSessionsAdminLoading ? <p className="admin-empty-lessons">Loading classes…</p> : adminClassSessions.length ? adminClassSessions.map((item: any) => <article className="admin-existing-lesson" key={item.id}>
                <div className="admin-existing-info">
                  <strong>{item.title}</strong>
                  <span className={item.is_published ? 'lesson-status published' : 'lesson-status unpublished'}>{item.is_published ? 'Published' : 'Hidden'}</span>
                  <small>{item.courses?.title || 'General academy class'} · {item.scheduled_at ? new Date(item.scheduled_at).toLocaleString() : ''}</small>
                  {item.description && <p>{item.description}</p>}
                  {item.meeting_url && <a href={item.meeting_url} target="_blank" rel="noreferrer">Open meeting link</a>}
                  <button type="button" className="jitsi-launch-button" onClick={() => setActiveJitsiClass({ title: item.title, room: 'IslamicAcademy-' + item.id.replace(/-/g, '') })}>Open Jitsi classroom</button>
                </div>
                <div className="admin-existing-actions"><button type="button" onClick={() => startEditClass(item)} disabled={classBusy}>Edit</button><button type="button" onClick={() => toggleClassPublished(item)} disabled={classBusy}>{item.is_published ? 'Hide' : 'Publish'}</button><button type="button" className="delete-lesson-button" onClick={() => deleteClassSession(item)} disabled={classBusy}>Delete</button></div>
              </article>) : <p className="admin-empty-lessons">No classes scheduled yet. Use the form above to create your first class.</p>}
            </div>
            <div className="admin-existing-lessons attendance-management-panel">
              <h3>Record Student Attendance</h3>
              <p className="admin-intro">Choose a class, then mark each registered student present or absent. Students will only see their own records.</p>
              <label>Choose class
                <select value={selectedAttendanceSessionId} onChange={e => setSelectedAttendanceSessionId(e.target.value)}>
                  <option value="">Select a scheduled class</option>
                  {adminClassSessions.map((item: any) => <option key={item.id} value={item.id}>{item.title} · {item.scheduled_at ? new Date(item.scheduled_at).toLocaleString() : ''}</option>)}
                </select>
              </label>
              {attendanceRosterNotice && <p className="admin-notice" role="status">{attendanceRosterNotice}</p>}
              {!selectedAttendanceSessionId ? <p className="admin-empty-lessons">Create a class above or select a scheduled class to record attendance.</p> : attendanceRosterLoading ? <p className="admin-empty-lessons">Loading students and attendance…</p> : attendanceStudents.length ? <div className="students-table-wrap"><table className="students-table">
                <thead><tr><th>#</th><th>Student</th><th>Email</th><th>Attendance</th><th>Mark</th></tr></thead>
                <tbody>{attendanceStudents.map((student: any, index: number) => {
                  const record = attendanceRoster[student.id]
                  const saving = attendanceSavingStudentId === student.id
                  return <tr key={student.id}><td>{String(index + 1).padStart(2, '0')}</td><td><strong>{student.full_name || 'Name not provided'}</strong></td><td>{student.email || '—'}</td><td><span className={'enrollment-status enrollment-status-' + String(record?.status || 'pending')}>{record?.status ? record.status.toUpperCase() : 'NOT MARKED'}</span></td><td><div className="enrollment-actions"><button type="button" onClick={() => markStudentAttendance(student, 'present')} disabled={Boolean(attendanceSavingStudentId)}>{saving ? 'Saving…' : 'Present'}</button><button type="button" onClick={() => markStudentAttendance(student, 'absent')} disabled={Boolean(attendanceSavingStudentId)}>{saving ? 'Saving…' : 'Absent'}</button></div></td></tr>
                })}</tbody>
              </table></div> : <p className="admin-empty-lessons">No registered students were found.</p>}
            </div>
          </section>}

          {activeAdminPage === 'recordings' && ['admin', 'super_admin'].includes(userRole) && <section className="admin-panel announcement-management">
            <div className="section-kicker">ON-DEMAND LEARNING</div>
            <h2>Manage Recorded Classes</h2>
            <p className="admin-intro">Add uploaded video files or YouTube recordings, attach PDF notes, and choose which students can view them.</p>
            <form className="admin-lesson-form" onSubmit={saveRecording}>
              <label>Recording title<input value={recordingTitle} onChange={e => setRecordingTitle(e.target.value)} required maxLength={160} placeholder="e.g. Introduction to Seerah" /></label>
              <label>Description<textarea value={recordingDescription} onChange={e => setRecordingDescription(e.target.value)} rows={3} maxLength={2000} placeholder="What will students learn in this recording?" /></label>
              <div className="admin-form-grid">
                <label>Video type<select value={recordingSource} onChange={e => { setRecordingSource(e.target.value as 'upload' | 'youtube'); setRecordingFile(null) }}><option value="upload">Upload video file</option><option value="youtube">YouTube link</option></select></label>
                <label>Course (optional)<select value={recordingCourseId} onChange={e => setRecordingCourseId(e.target.value)}><option value="">General academy recording</option>{adminCourses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
              </div>
              {recordingSource === 'upload' ? <label>Video file<input type="file" accept="video/*" onChange={e => setRecordingFile(e.target.files?.[0] || null)} required={!editingRecordingId} />{editingRecordingId && <small>Choose a new file only if you want to replace the current video.</small>}</label> : <label>YouTube URL<input type="url" value={recordingVideoUrl} onChange={e => setRecordingVideoUrl(e.target.value)} required placeholder="https://www.youtube.com/watch?v=..." /></label>}
              <div className="admin-form-grid">
                <label>Category<input value={recordingCategory} onChange={e => setRecordingCategory(e.target.value)} placeholder="e.g. Seerah, Qur’an, Hadith" /></label>
                <label>PDF notes URL (optional)<input type="url" value={recordingPdfUrl} onChange={e => setRecordingPdfUrl(e.target.value)} placeholder="https://.../notes.pdf" /></label>
              </div>
              <label className="admin-publish-toggle"><input type="checkbox" checked={recordingPublished} onChange={e => setRecordingPublished(e.target.checked)} /> Publish this recording for students</label>
              <button className="admin-submit-button" type="submit" disabled={recordingBusy}>{recordingBusy ? 'Saving…' : editingRecordingId ? 'Save recording changes' : 'Add recorded class'}</button>
              {editingRecordingId && <button className="admin-cancel-edit" type="button" onClick={resetRecordingForm}>Cancel editing</button>}
            </form>
            {recordingsNotice && <p className="admin-notice" role="status">{recordingsNotice}</p>}
            <div className="admin-existing-lessons">
              <h3>Recorded classes ({recordings.length})</h3>
              {recordingsLoading ? <p className="admin-empty-lessons">Loading recordings…</p> : recordings.length ? recordings.map((item: any) => <article className="admin-existing-lesson" key={item.id}>
                <div className="admin-existing-info"><strong>{item.title}</strong><span className={item.is_published ? 'lesson-status published' : 'lesson-status unpublished'}>{item.is_published ? 'Published' : 'Hidden'}</span><small>{item.courses?.title || 'General academy recording'} · {item.category || 'Uncategorised'} · {item.source_type === 'youtube' ? 'YouTube' : 'Uploaded video'}</small>{item.description && <p>{item.description}</p>}{item.pdf_url && <a href={item.pdf_url} target="_blank" rel="noreferrer">Open PDF notes</a>}</div>
                <div className="admin-existing-actions"><button type="button" onClick={() => startEditRecording(item)} disabled={recordingBusy}>Edit</button><button type="button" onClick={() => toggleRecordingPublished(item)} disabled={recordingBusy}>{item.is_published ? 'Hide' : 'Publish'}</button><button type="button" className="delete-lesson-button" onClick={() => deleteRecording(item)} disabled={recordingBusy}>Delete</button></div>
              </article>) : <p className="admin-empty-lessons">No recorded classes yet. Add your first recording using the form above.</p>}
            </div>
          </section>}

          {activeAdminPage === 'announcements' && ['admin', 'super_admin'].includes(userRole) && <section className="admin-panel announcement-management">
            <div className="section-kicker">COMMUNICATION CENTRE</div>
            <h2>Manage Announcements</h2>
            <p className="admin-intro">Share important academy updates with all registered students. Publishing an announcement automatically sends a notification.</p>
            <form className="admin-lesson-form announcement-form" onSubmit={saveAnnouncement}>
              <label>Announcement title<input value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} required maxLength={160} placeholder="e.g. Weekend class schedule" /></label>
              <label>Announcement message<textarea value={announcementMessage} onChange={e => setAnnouncementMessage(e.target.value)} required rows={5} maxLength={5000} placeholder="Write the announcement for your students..." /></label>
              <label className="admin-publish-toggle"><input type="checkbox" checked={announcementPublished} onChange={e => setAnnouncementPublished(e.target.checked)} /> Publish immediately and notify students</label>
              <button className="admin-submit-button" type="submit" disabled={announcementBusy}>{announcementBusy ? 'Saving…' : editingAnnouncementId ? 'Save announcement changes' : announcementPublished ? 'Publish announcement' : 'Save draft'}</button>
              {editingAnnouncementId && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingAnnouncementId(null); setAnnouncementTitle(''); setAnnouncementMessage(''); setAnnouncementPublished(true); setAnnouncementsNotice('Editing cancelled.') }}>Cancel editing</button>}
            </form>
            {announcementsNotice && <p className="admin-notice" role="status">{announcementsNotice}</p>}
            <div className="admin-existing-lessons">
              <h3>All announcements ({announcements.length})</h3>
              {announcementsLoading ? <p className="admin-empty-lessons">Loading announcements…</p> : announcements.length ? announcements.map((item: any) => <article className="admin-existing-lesson announcement-admin-item" key={item.id}>
                <div className="admin-existing-info announcement-admin-info"><strong>{item.title}</strong><span className={item.is_published ? 'lesson-status published' : 'lesson-status unpublished'}>{item.is_published ? 'Published' : 'Draft'}</span><small>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</small><p>{item.message}</p></div>
                <div className="admin-existing-actions"><button type="button" onClick={() => startEditAnnouncement(item)} disabled={announcementBusy}>Edit</button><button type="button" onClick={() => toggleAnnouncementPublished(item)} disabled={announcementBusy}>{item.is_published ? 'Unpublish' : 'Publish'}</button><button type="button" className="delete-lesson-button" onClick={() => deleteAnnouncement(item)} disabled={announcementBusy}>Delete</button></div>
              </article>) : <p className="admin-empty-lessons">No announcements yet. Create your first announcement above.</p>}
            </div>
          </section>}
          {activeAdminPage === 'enrollments' && ['admin', 'super_admin'].includes(userRole) && <section className="admin-panel enrollment-management">
            <div className="students-heading-row">
              <div><div className="section-kicker">STUDENT COURSE REGISTRATIONS</div><h2>Enrollment Management</h2><p className="admin-intro">Review student registrations and manage course access.</p></div>
              <div className="teacher-heading-actions"><span className="students-count">{academyEnrollments.length} TOTAL</span><button type="button" className="admin-submit-button" onClick={refreshEnrollments} disabled={enrollmentsLoading}>{enrollmentsLoading ? 'Refreshing…' : 'Refresh'}</button></div>
            </div>
            <label className="student-search-label">Search enrollments<input type="search" value={enrollmentSearch} onChange={e => setEnrollmentSearch(e.target.value)} placeholder="Search student, email or course..." /></label>
            {enrollmentsNotice && <p className="admin-notice" role="status">{enrollmentsNotice}</p>}
            {enrollmentsLoading ? <p className="admin-empty-lessons">Loading enrollments…</p> : (() => {
              const filteredEnrollments = academyEnrollments.filter((item: any) => [item.student_name, item.student_email, item.course_title, item.status].some(value => String(value || '').toLowerCase().includes(enrollmentSearch.toLowerCase())))
              return <div className="students-table-wrap"><table className="students-table enrollment-table">
                <thead><tr><th>#</th><th>Student</th><th>Email / Phone</th><th>Course</th><th>Enrolled</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>{filteredEnrollments.map((item: any, index: number) => <tr key={item.enrollment_id}>
                  <td>{String(index + 1).padStart(2, '0')}</td>
                  <td><strong>{item.student_name || 'Name not provided'}</strong></td>
                  <td>{item.student_email || '—'}<small className="enrollment-phone">{item.student_phone || 'Phone not provided'}</small></td>
                  <td>{item.course_title || 'Course unavailable'}</td>
                  <td>{item.enrolled_at ? new Date(item.enrolled_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</td>
                  <td><span className={'enrollment-status enrollment-status-' + String(item.status || 'pending').toLowerCase()}>{item.status || 'pending'}</span></td>
                  <td><div className="enrollment-actions">
                    <button type="button" onClick={() => updateEnrollmentStatus(item, 'approved')} disabled={enrollmentActionId === item.enrollment_id || item.status === 'approved'}>Approve</button>
                    <button type="button" onClick={() => updateEnrollmentStatus(item, 'rejected')} disabled={enrollmentActionId === item.enrollment_id || item.status === 'rejected'}>Reject</button>
                    <button type="button" className="enrollment-remove" onClick={() => removeEnrollment(item)} disabled={enrollmentActionId === item.enrollment_id}>Remove</button>
                  </div></td>
                </tr>)}
                {!filteredEnrollments.length && <tr><td colSpan={7} className="students-empty-cell">{enrollmentSearch ? 'No enrollments match your search.' : 'No student enrollments yet. New registrations will appear here.'}</td></tr>}
                </tbody>
              </table></div>
            })()}
          </section>}
          {activeAdminPage === 'settings' && ['admin', 'super_admin'].includes(userRole) && <section className="admin-panel admin-placeholder-page">
            <div className="section-kicker">NEXT DEVELOPMENT STAGE</div><h2>Academy Settings</h2>
            <p className="admin-intro">This workspace will be built in its own development stage.</p>
            <div className="admin-empty-lessons">No management controls are available here yet.</div>
          </section>}
          <div className="dashboard-welcome" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'block' }}>
            <div className="section-kicker">YOUR LEARNING SPACE</div>
            <h1>Assalamu Alaikum, <em>{studentName}</em></h1>
            <p>Welcome to your student dashboard. Your learning journey starts here.</p>
          </div>
          <section className="student-profile student-profile-panel" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'block' }}>
            <div className="profile-heading">
              <span className="profile-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="Your profile" /> : <UserRound size={24} />}</span>
              <div><strong>My Profile</strong><small>{currentUser.email}</small></div>
              {!profileEditing && <button className="profile-edit-button" onClick={() => { setProfileNotice(''); setProfileEditing(true) }}><Pencil size={14} /> Edit profile</button>}
            </div>
            {profileEditing ? <form className="profile-form" onSubmit={saveProfile}>
              <label>Full name<input value={profileName} onChange={e => setProfileName(e.target.value)} required maxLength={100} /></label>
              <label>Phone number<input type="tel" value={profilePhone} onChange={e => setProfilePhone(e.target.value)} placeholder="Optional" maxLength={30} /></label>
              <div className="profile-actions"><button className="profile-save-button" type="submit" disabled={profileBusy}><Save size={15} /> {profileBusy ? 'Saving…' : 'Save changes'}</button><button className="profile-cancel-button" type="button" onClick={() => { setProfileEditing(false); setProfileNotice('') }}>Cancel</button></div>
            </form> : <div className="profile-details"><div><small>FULL NAME</small><strong>{profileName || studentName}</strong></div><div><small>PHONE NUMBER</small><strong>{profilePhone || 'Not added'}</strong></div><span className="student-status"><span /> Student account</span></div>}
            <div className="profile-photo-actions"><label className="profile-photo-button">{avatarBusy ? 'Please wait…' : profileAvatarUrl ? 'Change photo' : 'Upload photo'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadProfilePhoto} disabled={avatarBusy} /></label>{profileAvatarUrl && <button type="button" className="profile-cancel-button" onClick={removeProfilePhoto} disabled={avatarBusy}>Remove photo</button>}<small>JPG, PNG or WebP · Maximum 5 MB</small></div>
            <div className="profile-security">
              {!showPasswordForm ? <button type="button" className="profile-password-button" onClick={() => { setProfileNotice(''); setShowPasswordForm(true) }}>Change password</button> : <form className="profile-form profile-password-form" onSubmit={changeAccountPassword}>
                <label>New password<input type="password" value={accountNewPassword} onChange={e => setAccountNewPassword(e.target.value)} minLength={6} autoComplete="new-password" placeholder="At least 6 characters" required /></label>
                <label>Confirm new password<input type="password" value={accountConfirmPassword} onChange={e => setAccountConfirmPassword(e.target.value)} minLength={6} autoComplete="new-password" placeholder="Enter the new password again" required /></label>
                <div className="profile-actions"><button className="profile-save-button" type="submit" disabled={passwordBusy}><Save size={15} /> {passwordBusy ? 'Updating…' : 'Update password'}</button><button className="profile-cancel-button" type="button" onClick={() => { setShowPasswordForm(false); setAccountNewPassword(''); setAccountConfirmPassword(''); setProfileNotice('') }}>Cancel</button></div>
              </form>}
            </div>
            {profileNotice && <p className="profile-notice" role="status">{profileNotice}</p>}
          </section>
          <section className="student-announcements-panel" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'block' }}>
            <div className="dashboard-section-heading"><div><div className="section-kicker">FROM THE ACADEMY</div><h2><Bell size={21} /> Academy Announcements</h2><p>Important news and updates from your academy.</p></div><span className="notification-count">{announcements.length} updates</span></div>
            {announcementsLoading ? <p>Loading announcements…</p> : announcementsNotice ? <p role="status">{announcementsNotice}</p> : announcements.filter(item => item.is_published).length ? <div className="announcement-student-list">
              {announcements.filter(item => item.is_published).map((item: any) => <article className="announcement-student-item" key={item.id}><div className="announcement-student-date">{item.created_at ? new Date(item.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'ACADEMY UPDATE'}</div><h3>{item.title}</h3><p>{item.message}</p></article>)}
            </div> : <div className="notifications-empty"><Bell size={22} /><p>No announcements have been published yet. Academy updates will appear here.</p></div>}
          </section>
          <section className="notifications-panel">
            <div className="dashboard-section-heading">
              <div><div className="section-kicker">STAY CONNECTED</div><h2><Bell size={21} /> Notifications</h2><p>Important updates from your academy.</p></div>
              <span className="notification-count">{notifications.filter(item => !item.is_read).length} unread</span>
            </div>
            {notificationsLoading ? <p>Loading notifications…</p> : notificationsNotice ? <p role="status">{notificationsNotice}</p> : notifications.length ? <div className="notification-list">
              {notifications.map((item: any) => <article className={item.is_read ? 'notification-item notification-read' : 'notification-item notification-unread'} key={item.id}>
                <div className="notification-item-icon"><Bell size={17} /></div>
                <div className="notification-item-content"><div className="notification-item-heading"><strong>{item.title}</strong><small>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</small></div><p>{item.message}</p>{!item.is_read && <button type="button" className="notification-read-button" onClick={() => markNotificationRead(item)}>Mark as read</button>}</div>
                {!item.is_read && <span className="notification-unread-dot" aria-label="Unread" />}
              </article>)}
            </div> : <div className="notifications-empty"><Bell size={22} /><p>You’re all caught up. New academy updates will appear here.</p></div>}
          </section>
          <section className="available-courses-panel student-recordings-panel" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'block' }}>
            <div className="dashboard-section-heading"><div><div className="section-kicker">LEARN ANYTIME</div><h2>Recorded Classes</h2><p>Watch published lessons and continue learning at your own pace.</p></div></div>
            {studentRecordingsNotice && <p className="profile-notice" role="status">{studentRecordingsNotice}</p>}
            {studentRecordingsLoading ? <p>Loading recorded classes…</p> : studentRecordings.length ? <div className="dashboard-grid">
              {studentRecordings.map((item: any) => {
                const progress = studentRecordingProgress[item.id]
                return <article className="dashboard-card" key={item.id}>
                  <span><PlayCircle size={21} /></span><h3>{item.title}</h3>
                  <small>{item.courses?.title || 'General academy'} · {item.category || 'Recorded lesson'}</small>
                  <p>{item.description || 'Open this recording to watch the class.'}</p>
                  {progress?.completed ? <small>COMPLETED</small> : progress?.watched_seconds ? <small>Continue · {Math.floor(progress.watched_seconds / 60)} min watched</small> : <small>NOT STARTED</small>}
                  <button type="button" className="admin-submit-button" onClick={() => openRecordedClass(item)}> {progress?.watched_seconds ? 'Continue watching' : 'Watch recording'} <ArrowRight size={15} /></button>
                  {item.pdf_url && <a href={item.pdf_url} target="_blank" rel="noreferrer">Open PDF notes</a>}
                </article>
              })}
            </div> : <p>No recorded classes have been published for your account yet.</p>}
          </section>
          <section className="available-courses-panel" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'block' }}>
            <div className="dashboard-section-heading"><div><div className="section-kicker">CONTINUE YOUR JOURNEY</div><h2>Available Courses</h2><p>Choose a course and send an enrollment request.</p></div></div>
            {enrollmentRequestNotice && <p className="profile-notice" role="status">{enrollmentRequestNotice}</p>}
            {publicCoursesLoading ? <p>Loading available courses…</p> : publicCoursesNotice ? <p role="status">{publicCoursesNotice}</p> : publicCourses.length ? <div className="dashboard-grid">
              {publicCourses.map((course: any) => {
                const existing = myCourses.find((item: any) => item.id === course.id)
                return <article className="dashboard-card" key={course.id}>
                  <div className="course-detail-icon"><BookOpen size={22} /></div>
                  <h3>{course.title}</h3>
                  <p>{course.description || 'Explore this course and begin your learning journey.'}</p>
                  {existing ? <span className="course-detail-status">{String(existing.enrollmentStatus || 'pending').toUpperCase()}</span> : <button type="button" className="admin-submit-button" onClick={() => requestEnrollment(course)} disabled={coursesLoading || enrollmentBusyCourseId === course.id}>{enrollmentBusyCourseId === course.id ? 'Sending request…' : 'Apply for Course'}</button>}
                </article>
              })}
            </div> : <p>No courses are currently available.</p>}
          </section>
          <div className="dashboard-section-heading" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'flex' }}><div><div className="section-kicker">YOUR ACADEMIC OVERVIEW</div><h2>{selectedCourse ? selectedCourse.title : 'My learning'}</h2></div></div>
          {selectedCourse ? <section className="course-detail-panel" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'block' }}>
            <button className="course-back-button" onClick={() => setSelectedCourse(null)}>← Back to My Courses</button>
            <div className="course-detail-icon"><BookOpen size={25} /></div>
            <div className="section-kicker">YOUR ENROLLED COURSE</div>
            <h2>{selectedCourse.title}</h2>
            <p>{selectedCourse.description || 'Your course information will be provided by the academy.'}</p>
            <span className={"course-detail-status status-" + (selectedCourse.enrollmentStatus || "pending").toLowerCase()}>{getEnrollmentStatusLabel(selectedCourse.enrollmentStatus)}</span>{!canOpenEnrolledCourse(selectedCourse.enrollmentStatus) && <p className="course-access-message">{selectedCourse.enrollmentStatus === "rejected" ? "This request was not approved. Please contact the academy for help." : "Your request is waiting for admin approval. Course lessons will unlock once it is approved."}</p>}
            <div className="course-lessons-heading"><h3>Course lessons</h3>
              {lessonsLoading ? <p>Loading lessons…</p> : lessonsNotice ? <p role="status">{lessonsNotice}</p> : lessons.length ? <div className="lesson-list">{lessons.map((lesson: any, index: number) => <article className={expandedLessonId === lesson.id ? 'lesson-item lesson-item-open' : 'lesson-item'} key={lesson.id}><div className="lesson-number">{index + 1}</div><div className="lesson-body"><button type="button" className="lesson-open-button" aria-expanded={expandedLessonId === lesson.id} onClick={() => setExpandedLessonId(current => current === lesson.id ? null : lesson.id)}><span>{lesson.title}</span><span className="lesson-open-label">{expandedLessonId === lesson.id ? 'Close lesson −' : 'Open lesson +'}</span></button>{expandedLessonId === lesson.id && <div className="lesson-expanded">{lesson.description && <p>{lesson.description}</p>}{lesson.content && <div className="lesson-content">{lesson.content}</div>}<div className="lesson-links">{lesson.video_url && <a href={lesson.video_url} target="_blank" rel="noreferrer"><PlayCircle size={14} /> Watch lesson</a>}{lesson.pdf_url && <a href={lesson.pdf_url} target="_blank" rel="noreferrer"><BookMarked size={14} /> Open PDF</a>}{!lesson.content && !lesson.video_url && !lesson.pdf_url && <p>Lesson details will be added by the academy.</p>}</div><div className="lesson-completion-row"><span className={lessonProgress[lesson.id]?.is_completed ? 'lesson-completion-status is-complete' : 'lesson-completion-status'}>{lessonProgress[lesson.id]?.is_completed ? 'Completed' : 'Not completed yet'}</span><button type="button" className="lesson-completion-button" onClick={() => markLessonCompleted(lesson)} disabled={lessonProgressBusyId === lesson.id}>{lessonProgressBusyId === lesson.id ? 'Saving…' : lessonProgress[lesson.id]?.is_completed ? 'Mark as incomplete' : 'Mark as completed'}</button></div></div>}</div></article>)}</div> : <p>No lessons have been published for this course yet.</p>}
            </div>
          </section> : <div className="dashboard-grid" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'grid' }}>
            <article className="dashboard-card courses-dashboard-card"><span><BookOpen size={21} /></span><h3>My Courses</h3>
              {coursesLoading ? <p>Loading your courses…</p> : coursesNotice ? <p>{coursesNotice}</p> : myCourses.length ? <div className="my-course-list">{myCourses.map((course: any) => <button type="button" className="my-course-item" key={course.id} onClick={() => canOpenEnrolledCourse(course.enrollmentStatus) && setSelectedCourse(course)} disabled={!canOpenEnrolledCourse(course.enrollmentStatus)}><strong>{course.title}</strong><small className={"enrollment-status-label status-" + (course.enrollmentStatus || "pending").toLowerCase()}>{getEnrollmentStatusLabel(course.enrollmentStatus)}</small>{course.description && <p>{course.description}</p>}<span className="course-open-label">{canOpenEnrolledCourse(course.enrollmentStatus) ? "Open course →" : course.enrollmentStatus === "rejected" ? "Contact academy for help" : "Waiting for approval"}</span></button>)}</div> : <p>You are not enrolled in any courses yet. Your courses will appear here after the academy enrols you.</p>}
              <small>COURSES</small></article>
            <article className="dashboard-card student-live-classes-card"><span><CalendarDays size={21} /></span><h3>Class Schedule</h3>
              {classSessionsLoading ? <p>Loading upcoming classes…</p> : classSessionsNotice ? <p role="status">{classSessionsNotice}</p> : classSessions.length ? <div className="my-course-list">{classSessions.map((session: any) => <div className="my-course-item" key={session.id}>
                <strong>{session.title}</strong>
                <small>{session.courses?.title || 'Academy class'}</small>
                <p>{new Date(session.scheduled_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                {session.description && <p>{session.description}</p>}
                <button type="button" className="jitsi-launch-button" onClick={() => setActiveJitsiClass({ title: session.title, room: 'IslamicAcademy-' + session.id.replace(/-/g, '') })}>Join live class</button>
                
              </div>)}</div> : <p>No upcoming classes have been scheduled yet. Your published class timings will appear here.</p>}
              <small>SCHEDULE</small></article>
            <article className="dashboard-card student-attendance-card"><span><ShieldCheck size={21} /></span><h3>Attendance</h3>
              {attendanceLoading ? <p>Loading attendance…</p> : attendanceNotice ? <p role="status">{attendanceNotice}</p> : attendanceRecords.length ? <div className="my-course-list">{attendanceRecords.map((record: any) => <div className="my-course-item" key={record.id}>
                <strong>{record.class_sessions?.title || 'Class session'}</strong>
                <small className={'enrollment-status-label status-' + String(record.status || '').toLowerCase()}>{String(record.status || 'unknown').toUpperCase()}</small>
                <p>{record.class_sessions?.scheduled_at ? new Date(record.class_sessions.scheduled_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : record.marked_at ? new Date(record.marked_at).toLocaleDateString() : 'Date not available'}</p>
              </div>)}</div> : <p>No attendance records have been added yet.</p>}
              <small>RECORD</small></article>
            <article className="dashboard-card learning-progress-card"><span><GraduationCap size={21} /></span><h3>Learning Progress</h3>{lessonProgressNotice ? <p role="status">{lessonProgressNotice}</p> : <><p>{Object.values(lessonProgress).filter((row: any) => row.is_completed && courseLearningLessons.some(lesson => lesson.id === row.lesson_id)).length} of {courseLearningLessons.length} lessons completed across your enrolled courses.</p><div className="learning-progress-track"><span style={{ width: (courseLearningLessons.length ? Math.round(Object.values(lessonProgress).filter((row: any) => row.is_completed && courseLearningLessons.some(lesson => lesson.id === row.lesson_id)).length / courseLearningLessons.length * 100) : 0) + '%' }} /></div><strong className="learning-progress-percent">{courseLearningLessons.length ? Math.round(Object.values(lessonProgress).filter((row: any) => row.is_completed && courseLearningLessons.some(lesson => lesson.id === row.lesson_id)).length / courseLearningLessons.length * 100) : 0}% complete</strong></>}<small>PROGRESS</small></article>
          </div>}
          {activeRecording && <div className="jitsi-modal-backdrop" role="dialog" aria-modal="true" aria-label={activeRecording.title + ' recording'}><section className="jitsi-modal recording-player-modal"><header className="jitsi-modal-header"><div><span className="section-kicker">RECORDED CLASS</span><h2>{activeRecording.title}</h2></div><button type="button" className="jitsi-close-button" onClick={() => setActiveRecording(null)} aria-label="Close recording"><X size={20} /></button></header>
            {recordingPlayerLoading ? <p className="admin-empty-lessons">Preparing your video…</p> : activeRecordingUrl ? activeRecording.source_type === 'youtube' ? <iframe title={activeRecording.title} src={activeRecordingUrl} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /> : <><video controls playsInline autoPlay src={activeRecordingUrl} onLoadedMetadata={e => { const saved = studentRecordingProgress[activeRecording.id]?.watched_seconds || 0; if (saved > 0 && saved < e.currentTarget.duration - 5) e.currentTarget.currentTime = saved }} onPause={e => saveRecordingProgress(activeRecording, e.currentTarget.currentTime, false)} onEnded={e => saveRecordingProgress(activeRecording, e.currentTarget.currentTime, true)} /><div className="recording-player-controls"><label>Playback speed <select value={recordingPlaybackRate} onChange={e => { const rate = Number(e.target.value); setRecordingPlaybackRate(rate); const video = document.querySelector('.recording-player-modal video') as HTMLVideoElement | null; if (video) video.playbackRate = rate }}><option value="0.5">0.5×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></div></> : <p className="admin-notice">The recording could not be opened. Please try again later.</p>}
            {activeRecording.description && <p className="recording-player-description">{activeRecording.description}</p>}
            {activeRecording.pdf_url && <a href={activeRecording.pdf_url} target="_blank" rel="noreferrer">Open PDF notes</a>}
          </section></div>}
          {activeJitsiClass && <div className="jitsi-modal-backdrop" role="dialog" aria-modal="true" aria-label={activeJitsiClass.title + ' live classroom'}><section className="jitsi-modal"><header className="jitsi-modal-header"><div><span className="section-kicker">LIVE CLASSROOM</span><h2>{activeJitsiClass.title}</h2></div><button type="button" className="jitsi-close-button" onClick={() => setActiveJitsiClass(null)} aria-label="Close classroom"><X size={20} /></button></header><iframe title={activeJitsiClass.title + ' Jitsi classroom'} src={'https://meet.jit.si/' + encodeURIComponent(activeJitsiClass.room)} allow="camera; microphone; fullscreen; display-capture; autoplay" referrerPolicy="no-referrer" allowFullScreen /><p className="jitsi-test-note">This is a public Jitsi test room. Anyone who knows the room name may be able to join. Do not share sensitive information.</p></section></div>}
          <div className="dashboard-note" style={{ display: ['admin', 'super_admin'].includes(userRole) ? 'none' : 'flex' }}><MoonStar size={19} /><p><strong>You're all set.</strong> Your account is active. Course content and class details will appear here as soon as the academy team sets up your enrolment.</p></div>
        </main>
        <footer className="dashboard-footer">© {new Date().getFullYear()} Islamic Academy · Knowledge • Faith • Growth</footer>
      </div>
    )
  }

  return (
    <div className="site-shell">
      <div className="announcement"><Sparkles size={14} /> A thoughtful place to learn, grow and connect with the Quran</div>
      <header className="header">
        <a className="brand" href="#home" aria-label="Islamic Academy home">
          <span className="brand-mark"><MoonStar size={25} /></span>
          <span><strong>Islamic Academy</strong><small>KNOWLEDGE • FAITH • GROWTH</small></span>
        </a>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#courses" onClick={() => setMenuOpen(false)}>Courses</a>
          <a href="#why-us" onClick={() => setMenuOpen(false)}>Why us</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button type="button" className="nav-login" onClick={(event) => { event.preventDefault(); event.stopPropagation(); setNotice(''); setShowLogin(true); setMenuOpen(false) }}>Student login <ArrowRight size={15} /></button>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-pattern" />
          <div className="hero-copy">
            <div className="eyebrow"><span /> YOUR JOURNEY TO KNOWLEDGE BEGINS HERE</div>
            <h1>Grow your faith.<br /><span className="heading-highlight">Enrich your life.</span></h1>
            <p className="hero-text">Discover a welcoming learning experience for Quran, Arabic and Islamic studies — guided by dedicated teachers, at a pace that works for you.</p>
            <div className="hero-actions">
              <a className="button-primary" href="#courses">Explore courses <ArrowRight size={17} /></a>
              <a className="button-secondary" href="#about"><PlayCircle size={18} /> Discover our academy</a>
            </div>
            <div className="hero-trust"><span><ShieldCheck size={17} /> Guided learning</span><span><BookOpen size={17} /> Meaningful knowledge</span></div>
          </div>
          <div className="hero-art">
            <div className="art-glow" />
            <div className="arch">
              <div className="arch-inner">
                <div className="quran-symbol">۞</div>
                <div className="arabic-art">اقْرَأْ</div>
                <div className="art-rule" />
                <p>READ · REFLECT · GROW</p>
              </div>
            </div>
            <div className="floating-note note-top"><span className="note-icon"><BookOpen size={18} /></span><span><b>Learn with purpose</b><small>One lesson at a time</small></span></div>
            <div className="floating-note note-bottom"><span className="note-icon gold"><GraduationCap size={19} /></span><span><b>A path for everyone</b><small>Begin your journey today</small></span></div>
          </div>
          <div className="hero-bottom"><span>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span><span>SEEK KNOWLEDGE WITH SINCERITY</span></div>
        </section>

        <section className="intro section-wrap" id="about">
          <div className="section-kicker">WELCOME TO OUR ACADEMY</div>
          <h2>Knowledge that <span className="heading-highlight">nurtures the soul.</span></h2>
          <p className="section-lead">We believe learning should be personal, purposeful and accessible. Our academy brings students and teachers together in a supportive environment rooted in Islamic values.</p>
          <div className="benefit-grid" id="why-us">
            {benefits.map(({ icon: Icon, title, text }) => <article className="benefit" key={title}><span className="benefit-icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p></article>)}
          </div>
        </section>

        <section className="courses-section" id="courses">
          <div className="section-wrap">
            <div className="courses-heading"><div><div className="section-kicker">LEARN AT YOUR OWN PACE</div><h2>Explore our <em>courses.</em></h2></div><p>Build strong foundations and deepen your understanding through guided learning.</p></div>
            <div className="course-grid">
              {publicCoursesLoading ? <p className="section-lead">Loading available courses…</p> : publicCoursesNotice ? <p className="section-lead" role="status">{publicCoursesNotice}</p> : publicCourses.length ? publicCourses.map((course) => <article className="course-card" key={course.id}><div className="course-card-top"><span className="course-symbol">۞</span><span className="course-level">AVAILABLE COURSE</span></div><h3>{course.title}</h3><p>{course.description || 'Explore this course and begin your learning journey with our academy.'}</p><div className="course-footer"><span>Enrolment enquiries welcome</span><a href="#contact" aria-label={'Ask about ' + course.title}><ArrowRight size={18} /></a></div></article>) : <p className="section-lead">New courses will be announced here soon.</p>}
            </div>
          </div>
        </section>

        <section className="cta-section" id="contact">
          <div className="cta-pattern">۞</div>
          <div className="section-kicker">TAKE THE FIRST STEP</div>
          <h2>Your learning journey<br /><em>starts with one step.</em></h2>
          <p>Have a question about courses or enrolment? We'd be happy to hear from you.</p>
          <a className="button-gold" href="mailto:info@islamicacademy.example">Contact the academy <ArrowRight size={17} /></a>
        </section>
      </main>

      <footer className="footer"><a className="brand footer-brand" href="#home"><span className="brand-mark"><MoonStar size={22} /></span><span><strong>Islamic Academy</strong><small>KNOWLEDGE • FAITH • GROWTH</small></span></a><span>© {new Date().getFullYear()} Islamic Academy. All rights reserved.</span><a href="#home">Back to top ↑</a></footer>

      {showLogin && <div className="modal-backdrop" onClick={() => setShowLogin(false)}><section className="login-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowLogin(false)} aria-label="Close"><X /></button><span className="brand-mark modal-mark"><MoonStar size={24} /></span><div className="section-kicker">{recoveryMode ? 'RESET PASSWORD' : forgotMode ? 'ACCOUNT RECOVERY' : isRegister ? 'JOIN OUR ACADEMY' : 'WELCOME BACK'}</div><h2>{recoveryMode ? 'Choose a new password' : forgotMode ? 'Forgot password?' : isRegister ? 'Create student account' : 'Student sign in'}</h2><p className="modal-copy">{recoveryMode ? 'Enter a new password for your account.' : forgotMode ? 'Enter the email address linked to your account. We will send you a password reset link.' : isRegister ? 'Create your account to begin your learning journey. Your account will start with student access.' : 'Sign in with the email address and password you used to register.'}</p>{recoveryMode ? <form onSubmit={saveNewPassword}><label>New password<input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="At least 6 characters" minLength={6} required autoComplete="new-password" /></label><button className="button-primary full-button" type="submit" disabled={busy}>{busy ? 'Please wait…' : 'Save new password'} <ArrowRight size={17} /></button></form> : forgotMode ? <form onSubmit={sendPasswordReset}><label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" /></label><button className="button-primary full-button" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'} <ArrowRight size={17} /></button></form> : <form onSubmit={handleAuth}>{isRegister && <label>Full name<input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" required autoComplete="name" /></label>}<label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={isRegister ? 'At least 6 characters' : 'Your password'} minLength={6} required autoComplete={isRegister ? 'new-password' : 'current-password'} /></label>{!isRegister && <button type="button" onClick={() => { setForgotMode(true); setNotice('') }} style={{border:0,background:'none',padding:0,color:'#8a7040',fontSize:11,fontWeight:700,cursor:'pointer'}}>Forgot password?</button>}<button className="button-primary full-button" type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button></form>}{notice && <p className="notice" role="status">{notice}</p>}{!recoveryMode && <p className="modal-copy" style={{textAlign:'center',marginTop:18,marginBottom:0}}>{forgotMode ? 'Remembered your password?' : isRegister ? 'Already have an account?' : 'New to the academy?'} <button type="button" onClick={() => { if (forgotMode) setForgotMode(false); else setIsRegister(!isRegister); setNotice(''); setPassword('') }} style={{border:0,background:'none',color:'#8a7040',fontWeight:700,cursor:'pointer'}}>{forgotMode ? 'Back to sign in' : isRegister ? 'Sign in' : 'Create an account'}</button></p>}<div className="connection-note"><span className={isSupabaseConfigured ? 'status-dot connected' : 'status-dot'} /> {isSupabaseConfigured ? 'Secure authentication connected' : 'Database connection is not configured'}</div></section></div>}
    </div>
  )
}
