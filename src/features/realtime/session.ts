import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { io } from 'socket.io-client'
import { create } from 'zustand'
import { useAuthStore } from '@/stores/auth-store'
import { api, clearCsrf, getApiErrorStatus } from '@/api/client'
import { realtimeEnabled } from './config'
import { chatEventRequestId } from './policy'

const useConnection = create<{ owner: string | null; connected: boolean }>(() => ({ owner: null, connected: false }))
export function useRealtimeConnected(owner: string | undefined) {
  return useConnection(s => s.connected && s.owner === owner)
}

/** Mount exactly once, inside QueryClientProvider, independent of route changes. */
export function useRealtimeSession() {
  const owner = useAuthStore(s => s.user?.id)
  const verified = useAuthStore(s => s.user?.isVerified === true && s.user?.role === 'ADMIN')
  const qc = useQueryClient()
  useEffect(() => {
    if (!realtimeEnabled || !owner || !verified) return
    const current = () => { const u = useAuthStore.getState().user; return u?.id === owner && u.isVerified && u.role === 'ADMIN' }
    let stopped = false
    const refresh = (queryKey: readonly unknown[]) => { if (!stopped && current()) void qc.invalidateQueries({ queryKey }) }
    const refreshInbox = () => {
      for (const prefix of ['admin-requests', 'admin-request', 'admin-orders', 'admin-order', 'admin-analytics']) refresh([prefix])
    }
    const refreshRequest = (id: string) => refresh(['admin-request', id])
    const base = import.meta.env.VITE_API_URL || '/api/v1'
    const origin = new URL(base, window.location.origin).origin
    const socket = io(origin, { path: '/socket.io', withCredentials: true, autoConnect: false })
    const status = (connected: boolean) => useConnection.setState({ owner, connected })
    const refreshAll = () => { refreshInbox(); refresh(['custom-request-messages', owner]) }
    const stop = () => {
      if (stopped) return
      stopped = true
      socket.removeAllListeners()
      socket.disconnect()
      if (useConnection.getState().owner === owner) useConnection.setState({ owner: null, connected: false })
    }
    const subscription = useAuthStore.subscribe(() => { if (!current()) stop() })
    socket.on('connect', () => { if (!current()) { stop(); return } status(true); refreshAll() })
    socket.on('connect_error', () => { if (!stopped) status(false) })
    socket.on('disconnect', reason => {
      if (stopped) return
      status(false)
      if (reason === 'io server disconnect' && current()) {
        // Revocation/store failure: no manual socket reconnect. Verify HTTP session first.
        void api.get<{ id: string; role: string; isVerified: boolean }>('/auth/me').then(({ data }) => {
          if (!stopped && current() && (data.id !== owner || data.role !== 'ADMIN' || !data.isVerified)) { clearCsrf(); useAuthStore.setState({ user: null }) }
        }).catch(error => { if (!stopped && current() && getApiErrorStatus(error) === 401) { clearCsrf(); useAuthStore.setState({ user: null }) } })
      }
    })
    socket.on('notifications.changed', refreshInbox)
    socket.on('chat.changed', (payload: unknown) => {
      const id = chatEventRequestId(payload)
      if (!id) return
      refresh(['custom-request-messages', owner, id])
      refreshRequest(id)
    })
    status(false)
    socket.connect()
    return () => { subscription(); stop() }
  }, [owner, verified, qc])
}
