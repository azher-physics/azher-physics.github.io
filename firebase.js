// يربط الموقع بقاعدة بيانات Firebase: تسجيل الطلاب + لوحة المعلم.
import { firebaseConfig } from './firebase-config.js';

const V = '10.12.2';
let FB = null;
try {
  if (firebaseConfig.apiKey && firebaseConfig.projectId) {
    const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    const fs = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
    const au = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
    const app = initializeApp(firebaseConfig);
    const db = fs.getFirestore(app);
    const auth = au.getAuth(app);
    FB = {
      // يُسجَّل الطالب مرة واحدة لكل جهاز، ويُحدَّث وقت آخر دخول
      async register(me) {
        await fs.setDoc(fs.doc(db, 'students', me.id), {
          name: String(me.name).slice(0, 60),
          cls: String(me.cls).slice(0, 20),
          first: me.first,
          last: new Date().toISOString()
        });
      },
      login: () => au.signInWithPopup(auth, new au.GoogleAuthProvider()).catch(e => (e && /popup/.test(e.code||'')) ? au.signInWithRedirect(auth, new au.GoogleAuthProvider()) : Promise.reject(e)),
      logout: () => au.signOut(auth),
      onAuth: cb => au.onAuthStateChanged(auth, cb),
      watch(next, error) {
        const q = fs.query(fs.collection(db, 'students'), fs.orderBy('first', 'desc'));
        return fs.onSnapshot(q, s => next(s.docs.map(d => d.data())), error);
      }
    };
  }
} catch (e) {
  console.error('Firebase init failed', e);
  FB = null;
}
window.FB = FB;
dispatchEvent(new Event('fb-ready'));
