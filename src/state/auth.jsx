import React, { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({children}){
  const [user, setUser] = useState(() => {
    try{ return JSON.parse(localStorage.getItem('currentUser')||'null') }catch(e){ return null }
  })

  useEffect(()=>{
    localStorage.setItem('currentUser', JSON.stringify(user))
  },[user])

  function login(found){
    setUser(found)
  }

  function logout(){
    setUser(null)
    localStorage.removeItem('currentUser')
  }

  return <AuthContext.Provider value={{user, login, logout}}>{children}</AuthContext.Provider>
}

export function useAuth(){ return useContext(AuthContext) }
