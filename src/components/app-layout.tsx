import { Outlet, useLocation } from 'react-router-dom'
import { Navbar } from './navbar'

export function AppLayout() {
  const location = useLocation()

  const showSearch = location.pathname === '/dashboard' || location.pathname === '/search'

  return (
    <>
      <Navbar showSearch={showSearch} />
      <Outlet />
    </>
  )
}
