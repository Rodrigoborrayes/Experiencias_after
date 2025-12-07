import React from 'react'
import { Link } from 'react-router-dom'

export default function Home(){
  return (
    <div style={{padding:24}}>
      <h2>Experiencias Ámbar</h2>
      <p>Proyecto convertido a React. Usa <Link to='/login'>Login</Link> para entrar.</p>
    </div>
  )
}
