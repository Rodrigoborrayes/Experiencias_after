import { Navigate, Route, Routes } from 'react-router-dom'
import Admin from './pages/Admin'
import BothScannerQr from './pages/BothScannerQr'
import Home from './pages/Home'
import Login from './pages/Login'
import AdminProtected from './pages/protectedRoutes/AdminProtected'
import BothProtected from './pages/protectedRoutes/bothProtected'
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

        {/* Rutas protegidas para administradores */}
        <Route element={<AdminProtected/>}>
          <Route path='/admin' element={<Admin/>} />
        </Route>

        {/* Rutas protegidas para vendedores */}
        <Route element={<SellerProtected/>}>
          <Route path='/vendedor' element={<Vendedor/>} />
        </Route>

        <Route element={<BothProtected/>}>
          <Route path='/qr-registration' element={<BothScannerQr/>} />
        </Route>

        {/* Ruta para manejar rutas no definidas */}
        <Route path='*' element={<Navigate to='/' replace/>} />
      </Routes>
    </AuthProvider>
  )
}
