import { Navigate, Route, Routes } from 'react-router-dom'
import Admin from './pages/Admin'
import Home from './pages/Home'
import Login from './pages/Login'
import AdminProtected from './pages/protectedRoutes/AdminProtected'
import SellerProtected from './pages/protectedRoutes/SellerProtected'
import Vendedor from './pages/Vendedor'
import { AuthProvider } from './state/auth'

export default function App(){
  return (
    <AuthProvider>
      <Routes>
        {/* Rutas publicas */}
        <Route path='/' element={<Home/>} />
        <Route path='/login' element={<Login/>} />
        <Route path='/home' element={<Home/>} />

        {/* Rutas protegidas para administradores */}
        <Route element={<AdminProtected/>}>
          <Route path='/admin' element={<Admin/>} />
        </Route>

        {/* Rutas protegidas para vendedores */}
        <Route element={<SellerProtected/>}>
          <Route path='/vendedor' element={<Vendedor/>} />
        </Route>

        {/* Ruta para manejar rutas no definidas */}
        <Route path='*' element={<Navigate to='/login' replace/>} />
      </Routes>
    </AuthProvider>
  )
}
