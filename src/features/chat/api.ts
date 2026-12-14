import { api, clearCsrf } from '@/api/client'
import { useAuthStore } from '@/stores/auth-store'
import axios from 'axios'
import { MESSAGE_LIMIT, type MessagePage, type ChatMessage, type SendMessage } from './model'

export const chatKey = (owner: string, requestId: string) => ['custom-request-messages', owner, requestId] as const
const path = (id: string) => '/admin/custom-requests/' + encodeURIComponent(id) + '/messages'
const current = (owner: string) => { const u = useAuthStore.getState().user; return u?.id === owner && u.role === 'ADMIN' && u.isVerified }
export function chatError(error: unknown) { return axios.isAxiosError<{error?: {code?: string}}>(error) ? { status: error.response?.status ?? 0, code: error.response?.data?.error?.code ?? '' } : { status: 0, code: '' } }
export async function listMessages(owner: string, id: string, page: number, signal: AbortSignal): Promise<MessagePage> {
  if (!current(owner)) throw new Error('Session changed')
  try {
    const { data } = await api.get<MessagePage>(path(id), { params: { page, limit: MESSAGE_LIMIT }, signal })
    if (!current(owner)) throw new Error('Session changed')
    return data
  } catch (error) { if (chatError(error).status === 401 && current(owner)) { clearCsrf(); useAuthStore.setState({ user: null }) } throw error }
}
export async function sendMessage(owner: string, id: string, body: SendMessage): Promise<ChatMessage> {
  if (!current(owner)) throw new Error('Session changed')
  const controller = new AbortController()
  const unsubscribe = useAuthStore.subscribe(() => { if (!current(owner)) controller.abort() })
  try {
    const { data } = await api.post<ChatMessage>(path(id), body, { signal: controller.signal })
    if (!current(owner)) throw new Error('Session changed')
    return data
  } catch (error) { if (chatError(error).status === 401 && current(owner)) { clearCsrf(); useAuthStore.setState({ user: null }) } throw error }
  finally { unsubscribe() }
}
