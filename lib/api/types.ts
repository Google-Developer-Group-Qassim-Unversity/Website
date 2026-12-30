// All Type Definitions - Aliased from `lib/api/schema.generated.ts` (run `pnpm types` to regenerate)

import type { components } from './schema.generated'

type Schema<K extends keyof components['schemas']> = components['schemas'][K]

// ===== API Response Types (from backend) =====

// Member Points Model
export type ApiMemberPoints = Required<Schema<'Member_points_model'>> & {
  uni_id?: string | null
}

export type ApiMembersPointsResponse = ApiMemberPoints[]

// Department Points Model
export type ApiDepartmentPoints = Schema<'Department_points_model'>
export type ApiDepartmentsPointsResponse = Schema<'Response_department_points_model'>

// Public club structure (sanitized display data from the admin app)
export type PublicClubDepartment = Schema<'PublicClubDepartmentResponse'>
export type PublicClubSemester = Schema<'PublicClubSemesterResponse'>
export type PublicClubStructure = Schema<'PublicClubStructureResponse'>

// Magazines
export type ApiMagazine = Schema<'MagazineResponse'>

// Project gallery
export type ApiProjectCard = Schema<'ProjectCard'>
export type ApiProjectList = Schema<'ProjectListResponse'>
export type ApiProjectDetail = Schema<'ProjectDetail'>
export type ApiOwnProject = Schema<'OwnProject'>
export type ApiProjectEvent = Schema<'ProjectEvent'>
export type ApiProjectFilters = Schema<'ProjectFilters'>
export type ApiProjectImage = Schema<'ProjectImage'>
export type ApiProjectPerson = Schema<'ProjectPerson'>
export type ApiProjectEligibility = Schema<'ProjectEligibility'>
export type ApiGitHubImport = Schema<'GitHubImport'>
export type ProjectStatus = Schema<'ProjectStatus'>
export type ProjectType = Schema<'ProjectType'>
export type SaveProjectPayload = Schema<'SaveProjectRequest'>

// Unified points history item (events + public bonuses)
export type ApiPointsHistoryItem = Required<Schema<'PointsHistoryItem_model'>>

// Event Model (deprecated compat list for points history)
export type ApiPointsEvent = Omit<Required<Schema<'Event_model'>>, 'location_type' | 'bonus_row'> & {
  /** 'online' / 'on-site' events have leaderboard pages; 'none' entries come from the points pages. */
  location_type: 'online' | 'on-site' | 'none'
  /** true when every action in this history row is a bonus action */
  bonus_row?: boolean
}

// Member Event History Response
export type ApiMemberPointsHistory = Omit<
  Schema<'Member_event_history_model'>,
  'member' | 'history' | 'events'
> & {
  member: ApiMemberPoints
  history?: ApiPointsHistoryItem[]
  events: ApiPointsEvent[]
}

// Department Event History Response
export type ApiDepartmentPointsHistory = Omit<
  Schema<'Department_points_history_model'>,
  'history' | 'events'
> & {
  history?: ApiPointsHistoryItem[]
  events: ApiPointsEvent[]
}

// ===== Internal App Types (transformed from API) =====

export interface Member {
  id: string
  name: string
  totalPoints: number
  rank: number
  departmentId: string
  isManager: boolean
}

export interface Department {
  id: string
  name: string
  totalPoints: number
  rank: number
  type?: 'administrative' | 'practical'
}

export interface PointsHistoryEntry {
  id: string
  date: string
  source: string
  points: number
  entityId: string // member or department ID
  entityType: 'member' | 'department'
}

export interface LeaderboardSummary {
  topMembers: Member[]
  topDepartments: Department[]
  totalMembers: number
  totalDepartments: number
}

// ===== Events Types =====

export type EventStatus = Schema<'Events_model'>['status']

/** Derived server-side from Riyadh wall-clock time. */
export type EventPhase = NonNullable<Schema<'Events_model'>['phase']>

export type RegistrationStatus = NonNullable<Schema<'EventsWithContentLinks_model'>['registration_status']>

/** Derived server-side from event status, phase, and form registration settings/window. */
export type EffectiveRegistrationStatus = Schema<'EventsWithContentLinks_model'>['effective_registration_status']

export type EventFormType = Schema<'FormType'>

export type MeetingUrlVisibility = Schema<'Events_model'>['meeting_url_visibility']

/** How much prior knowledge an event assumes. */
export type EventLevel = NonNullable<Schema<'Events_model'>['level']>

// A link to event content (slides, recordings) an admin pasted in. The label
// is the display name members see - never the Drive/YouTube filename behind it.
export type ApiEventContentLink = Omit<Schema<'EventContentLink_model'>, 'id'> & {
  id: string
}

export type ApiEventItem = Omit<
  Schema<'EventsWithContentLinks_model'>,
  | 'id'
  | 'description'
  | 'level'
  | 'image_url'
  | 'meeting_url'
  | 'meeting_url_visibility'
  | 'created_at'
  | 'content_links'
  | 'effective_registration_status'
  | 'is_registration_open'
> & {
  id: number
  description: string | null
  level: EventLevel
  image_url: string | null
  meeting_url: string | null
  meeting_url_visibility?: MeetingUrlVisibility
  created_at: string | null
  content_links?: ApiEventContentLink[]
  effective_registration_status?: EffectiveRegistrationStatus
  is_registration_open?: boolean
}

export type ApiOpenEventItem = Omit<
  Schema<'Open_Events_model'>,
  'id' | 'description' | 'level' | 'image_url' | 'meeting_url' | 'meeting_url_visibility' | 'created_at' | 'google_responders_url'
> & {
  id: number
  description: string | null
  level: EventLevel
  image_url: string | null
  meeting_url: string | null
  meeting_url_visibility?: MeetingUrlVisibility
  created_at: string | null
  google_responders_url: string | null
  content_links?: ApiEventContentLink[]
}

export type ApiMySubmissionItem = Schema<'MySubmission_model'>

export type ApiEventsResponse = ApiEventItem[]
export type ApiOpenEventsResponse = ApiOpenEventItem[]

// ===== Submission Types =====

export type SubmissionStatus = Schema<'submission_exists_model'>['submission_status']

// Type for the submission_type query parameter sent to the API
export type SubmissionType = 'none' | 'partial'

export type ApiSubmissionResponse = Omit<
  Schema<'submission_exists_model'>,
  'submission_timestamp' | 'is_accepted'
> & {
  submission_timestamp?: string | null
  is_accepted?: boolean
}

// ===== Semesters Types =====

export type ApiSemesterSummary = Schema<'Semester_summary_model'>

export type ApiSemestersResponse = Omit<Schema<'Semesters_model'>, 'current_semester' | 'details'> & {
  current_semester: number
  details?: ApiSemesterSummary[]
}

// ===== Attendance Types =====

export type AttendanceResponse = Schema<'CheckInResponse'>

export type AttendanceFeedback = Schema<'AttendanceFeedbackResponse'>

export type SubmitAttendanceFeedbackPayload = Schema<'SubmitAttendanceFeedbackRequest'>

// ===== Current Member Types =====

export type CurrentMember = Omit<
  Required<Schema<'Member_model'>>,
  'id' | 'public_name' | 'clerk_user_id'
> & {
  id: number
  public_name: string
  clerk_user_id?: string | null
}

export type UpdateMemberData = Omit<
  Schema<'MemberUpdateModel'>,
  'name' | 'public_name' | 'email' | 'phone_number' | 'gender'
> & {
  name?: string
  public_name?: string
  email?: string
  phone_number?: string
  gender?: 'Male' | 'Female'
}

export type AttendanceDate = Schema<'AttendanceDateEntry'>

export type ApiMyEventItem = ApiEventItem & {
  is_official: number
  attendance_dates: AttendanceDate[]
}

export type ApiMemberBonus = Required<Schema<'MemberBonus_model'>>

export type ApiMyEventsResponse = {
  attended: ApiMyEventItem[]
  participated: ApiMyEventItem[]
  bonuses?: ApiMemberBonus[]
}
