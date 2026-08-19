import { createBrowserRouter, Navigate } from 'react-router'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import LoginPage from '@/pages/LoginPage'
import ChatPage from '@/pages/ChatPage'
import NotFoundPage from '@/pages/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/chat" replace /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [{ path: '/chat', element: <ChatPage /> }],
  },
  { path: '*', element: <NotFoundPage /> },
])
