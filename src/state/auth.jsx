import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({children}){
  const [user, setUser] = useState(() => {
    try{ return JSON.parse(localStorage.getItem('currentUser')||'null') }catch(e){ return null }
  })

  useEffect(()=>{
    localStorage.setItem('currentUser', JSON.stringify(user))
  },[user])

  function login(userData){
    setUser(userData)
    // Guardar token si viene en userData
    if(userData?.token){
      localStorage.setItem('userToken', userData.token)
    }
    localStorage.setItem('userRole', userData?.role || '')
  }

  function logout(){
    setUser(null)
    localStorage.removeItem('currentUser')
    localStorage.removeItem('userRole')
    localStorage.removeItem('userToken')
  }

  return <AuthContext.Provider value={{user, login, logout, setUser}}>{children}</AuthContext.Provider>
}

export function useAuth(){ return useContext(AuthContext) }
