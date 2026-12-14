import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Page } from '../components/Page'
import DashboardPage from './DashboardPage'
import LoginPage from './LoginPage'
import RegisterPage from './RegisterPage'
import UserIdentityPage from './UserIdentityPage'
import AdminVerificationPage from './AdminVerificationPage'
import PublicVerifyPage from './PublicVerifyPage'
import { RequireAuth, RequireRole } from '../components/Guard'
import { ensureDefaultAdmin } from '../services/auth'
import { WalletProvider } from '../contexts/WalletContext'

export default function App() {
  React.useEffect(() => {
    ensureDefaultAdmin()
  }, [])

  return (
    <WalletProvider>
      <Routes>
      {/* Trang chủ */}
      <Route
        path="/"
        element={
          <Page title="Tổng quan Định danh">
            <DashboardPage />
          </Page>
        }
      />

      {/* Đăng nhập & Đăng ký */}
      <Route
        path="/login"
        element={
          <Page title="Đăng nhập Cổng định danh">
            <LoginPage />
          </Page>
        }
      />
      <Route
        path="/register"
        element={
          <Page title="Đăng ký Công dân">
            <RegisterPage />
          </Page>
        }
      />

      {/* Tra cứu công khai trên Blockchain */}
      <Route
        path="/verify"
        element={
          <Page title="Tra cứu Blockchain">
            <PublicVerifyPage />
          </Page>
        }
      />

      {/* Dành cho Công dân: Điền & xem hồ sơ danh tính */}
      <Route
        path="/profile"
        element={
          <Page title="Hồ sơ danh tính của tôi">
            <RequireAuth>
              <UserIdentityPage />
            </RequireAuth>
          </Page>
        }
      />

      {/* Dành cho Cán bộ (Admin): Quản trị & Xét duyệt danh tính */}
      <Route
        path="/admin"
        element={
          <Page title="Xét duyệt & Thẩm định Blockchain">
            <RequireRole role="admin">
              <AdminVerificationPage />
            </RequireRole>
          </Page>
        }
      />

      {/* Điều hướng mặc định */}
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </WalletProvider>
  )
}
