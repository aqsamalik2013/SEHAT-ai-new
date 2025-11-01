'use client';
import {useEffect, useState} from 'react';

import {FirebaseProvider, type FirebaseContextValue} from './provider';
import {initializeFirebase} from '.';

export function FirebaseClientProvider({children}: {children: React.ReactNode}) {
  const [firebase, setFirebase] = useState<FirebaseContextValue>({
    app: null,
    auth: null,
    firestore: null,
  });

  useEffect(() => {
    const {app, auth, firestore} = initializeFirebase();
    setFirebase({app, auth, firestore});
  }, []);

  return <FirebaseProvider value={firebase}>{children}</FirebaseProvider>;
}
