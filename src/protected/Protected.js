import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom/cjs/react-router-dom.min';

const hasValidToken = (value) =>
  Boolean(value) && value !== 'undefined' && value !== 'null';

const Protected = ({ children }) => {
  const [token, setToken] = useState(() => {
    const storedToken = localStorage.getItem('token');
    return hasValidToken(storedToken) ? storedToken : null;
  });
  const history = useHistory();

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (!hasValidToken(storedToken)) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      setToken(null);
      history.replace('/');
    } else {
      setToken(storedToken);
    }
  }, [history]);

  if (!token) {
    return null;
  }

  return <>{children}</>;
};

export default Protected;
