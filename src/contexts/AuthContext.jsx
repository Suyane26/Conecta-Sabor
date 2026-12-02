import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, getAdditionalUserInfo, sendPasswordResetEmail, setPersistence, browserLocalPersistence, browserSessionPersistence, updateProfile, deleteUser, signOut, onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, where, writeBatch } from "firebase/firestore";
import { auth, db } from "../firebase";
const AuthContext = createContext();
export function useAuth() { return useContext(AuthContext); }
const PERFIS_EQUIPE = ["funcionario", "cozinha", "entregador"];
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null); const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true); const [carregandoDados, setCarregandoDados] = useState(false);
  const ultimaBusca = useRef(0);
  async function buscarDados(uid) { const n = ++ultimaBusca.current; const snap = await getDoc(doc(db, "usuarios", uid)); if (n === ultimaBusca.current) setDados(snap.exists() ? { id: snap.id, ...snap.data() } : null); }
  async function recarregar() { if (auth.currentUser) await buscarDados(auth.currentUser.uid); }
  async function desfazerConta(user) { try { await deleteUser(user); } catch { await signOut(auth); } }
  async function verificarCadastro(user) { const snap = await getDoc(doc(db, "usuarios", user.uid)); if (!snap.exists()) { await desfazerConta(user); const e = new Error("Cadastro não encontrado"); e.code = "app/sem-cadastro"; throw e; } }
  async function definirPersistencia(l) { await setPersistence(auth, l ? browserLocalPersistence : browserSessionPersistence); }
  async function entrar(email, senha, lembrar = true) { await definirPersistencia(lembrar); const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), senha); await verificarCadastro(cred.user); }
  async function entrarComGoogle(lembrar = true) { await definirPersistencia(lembrar); const cred = await signInWithPopup(auth, new GoogleAuthProvider()); await verificarCadastro(cred.user); }
  function redefinirSenha(email) { return sendPasswordResetEmail(auth, email.trim().toLowerCase()); }
  async function cadastrarUsuario({ nome, email, senha, perfil, restauranteId }) {
    const perfilFinal = String(perfil || "").toLowerCase();
    if (perfilFinal === "dono") { const e = new Error("Use o cadastro de restaurante para criar o dono."); e.code = "app/perfil-invalido"; throw e; }
    if (perfilFinal === "cliente") { if (!nome?.trim()) throw new Error("Informe seu nome."); }
    else { if (!PERFIS_EQUIPE.includes(perfilFinal)) { const e = new Error("Perfil inválido."); e.code = "app/perfil-invalido"; throw e; } if (!restauranteId) { const e = new Error("Link de convite inválido: sem restaurante."); e.code = "app/sem-restaurante"; throw e; } }
    const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), senha);
    try { await updateProfile(cred.user, { displayName: nome.trim() }); await setDoc(doc(db, "usuarios", cred.user.uid), { nome: nome.trim(), email: email.trim().toLowerCase(), perfil: perfilFinal, restauranteId: perfilFinal === "cliente" ? null : restauranteId, status: "ativo", criadoEm: serverTimestamp() }); await buscarDados(cred.user.uid); }
    catch (erro) { await desfazerConta(cred.user); throw erro; }
  }
  async function cadastrarRestaurante({ nomeRestaurante, cnpj, nomeDono, email, senha }) {
    const cnpjLimpo = String(cnpj || "").replace(/\D/g, "");
    if (cnpjLimpo.length !== 14) { const e = new Error("CNPJ inválido."); e.code = "app/cnpj-invalido"; throw e; }
    const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), senha);
    try {
      const repetido = await getDocs(query(collection(db, "restaurantes"), where("cnpj", "==", cnpj), limit(1)));
      if (!repetido.empty) { const e = new Error("CNPJ já cadastrado"); e.code = "app/cnpj-ja-cadastrado"; throw e; }
      await updateProfile(cred.user, { displayName: nomeDono.trim() });
      const refRestaurante = doc(collection(db, "restaurantes")); const lote = writeBatch(db);
      lote.set(refRestaurante, { nome: nomeRestaurante.trim(), cnpj, donoId: cred.user.uid, donoNome: nomeDono.trim(), criadoEm: serverTimestamp() });
      lote.set(doc(db, "usuarios", cred.user.uid), { nome: nomeDono.trim(), email: email.trim().toLowerCase(), perfil: "dono", restauranteId: refRestaurante.id, status: "ativo", criadoEm: serverTimestamp() });
      await lote.commit(); await buscarDados(cred.user.uid);
    } catch (erro) { await desfazerConta(cred.user); throw erro; }
  }
  async function cadastrarComGoogle({ perfil, restauranteId }) {
    const perfilFinal = String(perfil || "cliente").toLowerCase();
    if (perfilFinal === "dono") throw new Error("Use o cadastro de restaurante para criar o dono.");
    if (perfilFinal !== "cliente" && !PERFIS_EQUIPE.includes(perfilFinal)) throw new Error("Perfil inválido.");
    if (perfilFinal !== "cliente" && !restauranteId) throw new Error("Link de convite inválido.");
    const cred = await signInWithPopup(auth, new GoogleAuthProvider());
    const contaNova = getAdditionalUserInfo(cred)?.isNewUser;
    try { const ref = doc(db, "usuarios", cred.user.uid); const snap = await getDoc(ref);
      if (!snap.exists()) await setDoc(ref, { nome: cred.user.displayName || "", email: (cred.user.email || "").toLowerCase(), perfil: perfilFinal, restauranteId: perfilFinal === "cliente" ? null : restauranteId, status: "ativo", criadoEm: serverTimestamp() });
      await buscarDados(cred.user.uid);
    } catch (erro) { if (contaNova) await desfazerConta(cred.user); throw erro; }
  }
  function sair() { return signOut(auth); }
  useEffect(() => { const cancelar = onAuthStateChanged(auth, async (user) => { setUsuario(user); if (user) { setCarregandoDados(true); try { await buscarDados(user.uid); } catch (e) { console.error(e); setDados(null); } finally { setCarregandoDados(false); } } else { ultimaBusca.current++; setDados(null); setCarregandoDados(false); } setCarregando(false); }); return cancelar; }, []);
  return <AuthContext.Provider value={{ usuario, dados, perfil: dados?.perfil ?? null, carregandoDados, entrar, entrarComGoogle, redefinirSenha, cadastrarUsuario, cadastrarRestaurante, cadastrarComGoogle, recarregar, sair }}>{!carregando && children}</AuthContext.Provider>;
}
