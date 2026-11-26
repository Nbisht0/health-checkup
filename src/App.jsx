import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { PreviewProvider } from './context/PreviewContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PreviewProvider>
          <AppRoutes />
        </PreviewProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
