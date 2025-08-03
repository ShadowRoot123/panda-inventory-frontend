import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './features/auth/stores'
import { ThemeProvider } from './contexts/theme-context'
import { LanguageProvider } from './contexts/language-context'
import { AppRouter } from './router'
import ErrorBoundary from './components/error-boundary'
import './App.css'

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <BrowserRouter>
              <AppRouter />
            </BrowserRouter>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
