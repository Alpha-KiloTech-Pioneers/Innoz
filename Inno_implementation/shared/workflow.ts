export const roles = ['admin', 'staff', 'student'] as const
export type Role = typeof roles[number]

export const campuses = ['Pattanakarn', 'Romklao'] as const
export type Campus = typeof campuses[number]

export const categoryNames = [
  'Event Tech & QR',
  'Design & Canva',
  'Slide Makeover',
  'IT Troubleshooting',
  'Video Editing',
  'Data & Excel',
] as const

export const activeLimit = 2

export type Status = 'Open' | 'In Progress' | 'Pending Review' | 'Revision Requested' | 'Completed' | 'Cancelled'
export const isClosed = (status: Status) => status === 'Completed' || status === 'Cancelled'
export const campusDate = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Bangkok' }).format(new Date())

export type User = { id: string; name: string; role: Role; department: string }
export type Student = Pick<User, 'id' | 'name'>
export type PortalProfile = {
  displayName?: string
  department?: string
  photoVersion?: string
  bio: string
  skills: string[]
  available: boolean
}

export type ProfileUpdate = Omit<PortalProfile, 'photoVersion'> & { photo?: string | null }
export const profileLabelLimit = 100
export const profilePhotoSize = 320
export const profilePhotoBase64Limit = 64 * 1024

export function withProfileIdentity(user: User, profile?: PortalProfile): User {
  return {
    ...user,
    name: profile?.displayName ?? user.name,
    department: profile?.department ?? user.department,
  }
}

export type NewRequest = {
  title: string
  description: string
  campus: Campus
  category: number
  due: string
  integrity: boolean
}

export const actionNames = ['accept', 'deliver', 'approve', 'revise', 'cancel', 'report', 'assign', 'dismissReport'] as const
export type ActionName = typeof actionNames[number]
export type RequestAction = { type: ActionName; note?: string; assigneeId?: string | null }

export type TimelineEvent = {
  type: ActionName | 'create'
  actor: string
  at: string
  note?: string
}

export type Ticket = Omit<NewRequest, 'integrity'> & {
  id: string
  requesterId: string
  requester: string
  department: string
  status: Status
  assigneeId: string | null
  assignee: string | null
  delivery?: string
  revision?: string
  report?: TimelineEvent
  history: TimelineEvent[]
}

export type Workspace = {
  user: User
  tickets: Ticket[]
  students: Student[]
  notifications?: { unread: number; through: number }
  profile?: PortalProfile
  accounts?: User[]
}
