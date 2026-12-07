import { Routes, Route } from 'react-router-dom'
import Menu from './pages/Menu'
import Kitchen from './pages/Kitchen'
import Admin from './pages/Admin'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Menu />} />
      <Route path="/kitchen" element={<Kitchen />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  )
}