import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './features/auth/stores'
import { AppRouter } from './router'
import ErrorBoundary from './components/error-boundary'
import './App.css'

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
