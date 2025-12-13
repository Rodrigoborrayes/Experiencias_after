import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({children}){
  const [user, setUser] = useState(() => {
    try{ 
      const userStr = localStorage.getItem('currentUser');
      const userData = JSON.parse(userStr || 'null');
      return userData;
    }catch(e){ 
      console.error('Error parseando currentUser:', e);
      return null;
    }
  })

  useEffect(()=>{
    const userStr = JSON.stringify(user);
    localStorage.setItem('currentUser', userStr);
  },[user])

  function login(userData){
    setUser(userData)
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
