import { Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getMe } from "../api"; 

export default function ProtectedRoute({ children }) {
  const [allowed, setAllowed] = useState(null)

  useEffect(() => {
    const check = async () => {
      const user = await getMe()
      if (!user) return setAllowed(false)
      setAllowed(user.role === 'admin')
    }
    check()
  }, [])

  if (allowed === null) return null
  if (!allowed) return <Navigate to="/login" />

  return children
}