import { firestore } from '@/config/firebase';
import { useAuthStore } from '@/store/auth-store';
import { UserDocument } from '@/types/user';
import auth from '@react-native-firebase/auth';
import { useEffect, useState } from 'react';

export const useAuth = () => {
  const { user, isLoading, setUser, setLoading } = useAuthStore();
  const [userDocument, setUserDocument] = useState<UserDocument | null>(null);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, [setUser, setLoading]);

  useEffect(() => {
    if (!user?.uid) {
      setUserDocument(null);
      return;
    }

    const unsubscribe = firestore()
      .collection('users')
      .doc(user.uid)
      .onSnapshot(
        (doc) => {
          if (doc.exists) {
            setUserDocument(doc.data() as UserDocument);
          } else {
            setUserDocument(null);
          }
        },
        (error) => {
          console.error('Error fetching user document:', error);
          setUserDocument(null);
        }
      );

    return unsubscribe;
  }, [user?.uid]);

  const signUp = async (email: string, password: string, username: string) => {
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;
      
      const userData: Omit<UserDocument, 'createdAt' | 'updatedAt' | 'lastLoginAt'> & {
        createdAt: any;
        updatedAt: any;
        lastLoginAt: any;
      } = {
        uid: user.uid,
        email: email,
        username: username,
        displayName: username,
        bio: null,
        points: 0,
        totalPointsEarned: 0,
        isActive: true,
        isEmailVerified: false,
        locale: 'ja',
        loginCount: 1,
        activityCount: 0,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        lastLoginAt: firestore.FieldValue.serverTimestamp(),
      };
      
      await firestore().collection('users').doc(user.uid).set(userData);
      
      return { success: true, user: userCredential.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      const user = userCredential.user;
      
      const userDocRef = firestore().collection('users').doc(user.uid);
      const userDoc = await userDocRef.get();
      
      if (userDoc.exists()) {
        await userDocRef.update({
          lastLoginAt: firestore.FieldValue.serverTimestamp(),
          loginCount: firestore.FieldValue.increment(1),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      }
      
      return { success: true, user: userCredential.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const signOut = async () => {
    try {
      await auth().signOut();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  return {
    user,
    userDocument,
    isLoading,
    signUp,
    signIn,
    signOut,
  };
};

