import { config } from './firebase-config.js';
export const demo = !config;
export let user = null, admin = false;
let db, auth, f, a;
export async function init() {
    if (demo) return;
    const base = 'https://www.gstatic.com/firebasejs/10.14.1/';
    const app = await import(base + 'firebase-app.js'); f = await import(base + 'firebase-firestore.js'); a = await import(base + 'firebase-auth.js');
    const instance = app.initializeApp(config); db = f.getFirestore(instance); auth = a.getAuth(instance);
await new Promise(resolve => {
    a.onAuthStateChanged(auth, async u => {
        user = u;
        admin = !!u && u.uid === "RCbUxVnsgRf9o0CVirrAbKvJw9J2";
        resolve();
    });
});}
const seed = [['Minecraft', 'Песочница', 9], ['GTA V', 'Экшен', 9], ['Counter-Strike 2', 'Шутер', 8], ['Cyberpunk 2077', 'RPG', 8], ['Red Dead Redemption 2', 'Приключения', 9]];
function local(name) { return JSON.parse(localStorage.getItem(name) || JSON.stringify(name === 'games' ? seed.map(([title, genre, rating], i) => ({ id: String(i), title, genre, rating, imageUrl: 'img/game.svg' })) : [])); }
export async function read(name) { if (demo) return local(name); let q = f.collection(db, name); if (name === 'scores') q = f.query(q, f.orderBy('score', 'desc'), f.limit(10)); return (await f.getDocs(q)).docs.map(d => ({ ...d.data(), id: d.id })); }
export async function save(name, data, id) { if (demo) { let rows = local(name); if (id) rows = rows.map(r => r.id === id ? { ...r, ...data } : r); else rows.push({ ...data, id: crypto.randomUUID() }); localStorage.setItem(name, JSON.stringify(rows)); return; } if (id) await f.updateDoc(f.doc(db, name, id), data); else await f.addDoc(f.collection(db, name), { ...data, ownerId: user.uid }); }
export async function remove(name, id) { if (demo) { localStorage.setItem(name, JSON.stringify(local(name).filter(r => r.id !== id))); return; } await f.deleteDoc(f.doc(db, name, id)); }
export async function login(email, password, register) { if (demo) throw Error('Для авторизации подключите Firebase'); await (register ? a.createUserWithEmailAndPassword : a.signInWithEmailAndPassword)(auth, email, password); location.reload(); }
export async function logout() { await a.signOut(auth); location.reload(); }
