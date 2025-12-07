import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Admin from './pages/Admin'
import Vendedor from './pages/Vendedor'
import Home from './pages/Home'
import { AuthProvider, useAuth } from './state/auth'

function PrivateRoute({ children, role }){
  const { user } = useAuth()
  if(!user) return <Navigate to='/login' replace />
  if(role && user.role !== role) return <Navigate to='/' replace />
  return children
}

export default function App(){
  return (
    <AuthProvider>
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/login' element={<Login/>} />
        <Route path='/admin' element={<PrivateRoute role='admin'><Admin/></PrivateRoute>} />
        <Route path='/vendedor' element={<PrivateRoute role='vendedor'><Vendedor/></PrivateRoute>} />
        <Route path='*' element={<Navigate to='/' replace/>} />
      </Routes>
    </AuthProvider>
  )
}
