
// src/hooks/usePermissions.js
import { useEffect, useState } from 'react';
import { decryptData } from './cryptoUtils';
import { Redirect, Route } from 'react-router-dom/cjs/react-router-dom.min';
import { toast } from 'react-toastify';

export const PERMISSIONS_UPDATED_EVENT = 'permissionsUpdated';

const readPermissionsFromStorage = () => {
  const encryptedPermissions = localStorage.getItem('permissions');
  if (!encryptedPermissions) {
    return [];
  }

  try {
    const storedPermissions = decryptData(encryptedPermissions);
    if (!Array.isArray(storedPermissions)) {
      return [];
    }

    // Filter permissions to get only those with a value of true
    return storedPermissions.filter((permission) => {
      if (!permission || typeof permission !== 'object') return false;
      const key = Object.keys(permission)[0];
      return Boolean(key) && permission[key] === true;
    });
  } catch (error) {
    console.error('Failed to decrypt permissions', error);
    return [];
  }
};

const usePermissions = () => {
  const [permissions, setPermissions] = useState(() => readPermissionsFromStorage());

  useEffect(() => {
    const syncPermissions = () => {
      setPermissions(readPermissionsFromStorage());
    };

    syncPermissions();
    window.addEventListener(PERMISSIONS_UPDATED_EVENT, syncPermissions);
    window.addEventListener('storage', syncPermissions);

    return () => {
      window.removeEventListener(PERMISSIONS_UPDATED_EVENT, syncPermissions);
      window.removeEventListener('storage', syncPermissions);
    };
  }, []);

  return permissions;
};

export default usePermissions;

export const hasPermission = (permissions, permissionKey) => {
  if (!Array.isArray(permissions) || !permissionKey) return false;
  const target = String(permissionKey).trim().toLowerCase();
  return permissions.some((permission) => {
    if (!permission || typeof permission !== 'object') return false;
    return Object.keys(permission).some(
      (key) => key.trim().toLowerCase() === target && permission[key] === true
    );
  });
};

export const hasAnyPermission = (permissions, permissionKeys = []) => {
  if (!Array.isArray(permissionKeys) || permissionKeys.length === 0) return false;
  return permissionKeys.some((key) => hasPermission(permissions, key));
};

const SEHAT_ALLOWED_MOBILE = "9558822345";

/** Returns true only when the logged-in user mobile matches the Sehat Point owner account. */
export const canAccessSehatPoint = () => {
  const rawContact = localStorage.getItem("contact") || "";
  const normalized = String(rawContact).replace(/\D/g, "").slice(-10);
  return normalized === SEHAT_ALLOWED_MOBILE;
};

export const PermissionGate = ({ requiredPermission, children }) => {
  const permissions = usePermissions();
  const hasStoredPermissions = Boolean(localStorage.getItem('permissions'));

  if (!requiredPermission || !hasStoredPermissions) {
    return children;
  }

  const allowed = Array.isArray(requiredPermission)
    ? hasAnyPermission(permissions, requiredPermission)
    : hasPermission(permissions, requiredPermission);

  if (allowed) {
    return children;
  }

  return <Redirect to="/errorPage" />;
};

export const ProtectedRoute = ({ component: Component, requiredPermission, ...rest }) => {
  const permissions = usePermissions();
  const hasStoredPermissions = Boolean(localStorage.getItem('permissions'));

  return (
    <Route
      {...rest}
      render={(props) => {
        const allowed =
          !hasStoredPermissions ||
          (Array.isArray(requiredPermission)
            ? hasAnyPermission(permissions, requiredPermission)
            : hasPermission(permissions, requiredPermission));

        if (allowed) {
          return <Component {...props} />;
        } else {
          toast.dismiss();
          toast.error("You do not have permission to access this page.");
          return <Redirect to="/errorPage" />;
        }
      }}
    />
  );
};
