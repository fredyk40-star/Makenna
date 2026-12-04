import { useLocation, useNavigate } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';

const RouteErrorBoundary = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <ErrorBoundary
      key={location.key}
      onGoHome={() => navigate('/', { replace: true })}
    >
      {children}
    </ErrorBoundary>
  );
};

export default RouteErrorBoundary;
