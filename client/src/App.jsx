import { AuthProvider } from './contexts/AuthContext';
import AuthWrapper from './components/AuthWrapper';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <AuthProvider>
      <AuthWrapper>
        <Dashboard />
      </AuthWrapper>
    </AuthProvider>
  );
}

export default App;
