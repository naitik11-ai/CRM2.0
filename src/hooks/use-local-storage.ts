
import { useState, useEffect } from 'react';

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  // We are not using localStorage anymore, so this hook is deprecated.
  // It's kept here to avoid breaking changes in case other components are using it.
  // For new components, please use Firebase/Firestore.
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  useEffect(() => {
    console.warn("useLocalStorage is deprecated. Please migrate to Firestore.");
  }, []);

  const setValue = (value: T | ((val: T) => T)) => {
     if (value instanceof Function) {
        setStoredValue(value(storedValue));
      } else {
        setStoredValue(value);
      }
  }


  return [storedValue, setValue];
}

export default useLocalStorage;
