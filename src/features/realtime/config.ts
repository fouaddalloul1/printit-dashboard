// All new capabilities are opt-in until the target backend is migrated and verified.
export const chatEnabled = import.meta.env.VITE_CUSTOM_REQUEST_CHAT === 'true' && !(import.meta.env.VITE_USE_MOCKS === 'true')
export const realtimeEnabled = import.meta.env.VITE_REALTIME_ENABLED === 'true' && !(import.meta.env.VITE_USE_MOCKS === 'true')
export const resumeReviewEnabled = import.meta.env.VITE_RESUME_REVIEW === 'true' && !(import.meta.env.VITE_USE_MOCKS === 'true')
