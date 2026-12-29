import Login from './pages/Login';
import { useState } from 'react';
import Tasks from './pages/Tasks';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  if (!token) {
    return <Login onLogin={setToken} />;
  } 
  return <Tasks onLogout={setToken} />;
}

export default App
