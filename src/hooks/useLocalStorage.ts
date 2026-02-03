import { useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    const jsonValue = localStorage.getItem(key); //пытаемся брать значение из localStorage

    if (jsonValue == null) {
      //если его нет, то надо понять, что нам пришло: функция или значение
      if (typeof initialValue === 'function') {
        return (initialValue as () => T)(); //если функция -- вызываем ее
      } else {
        return initialValue; // иначе отдаем значение
      }
    } else {
      return JSON.parse(jsonValue);
    }
  }); // рабоатет только один раз при первом рендере

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [value, key]);

  return [value, setValue] as [T, typeof setValue];
}
