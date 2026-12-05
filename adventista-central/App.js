import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, Image, ScrollView, ActivityIndicator, StatusBar, KeyboardAvoidingView, Platform, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Intro from './src/Intro';
import Spotlight from './src/Spotlight';
import ThemeToggle from './src/ThemeToggle';
import Backdrop, { Waves } from './src/Backdrop';
import { ThemeProvider, useTheme, TOP, shade } from './src/theme';
import { API_URL, GROUPS, CLUBS, SERIF, DELFINES_LOGO } from './src/data';

const COL = { width: '100%', maxWidth: 560, alignSelf: 'center' };
const DELFINES = { light: '#0B7FA3', dark: '#3FC1E8' };

// Logo con base de cristal para que se lea bien sobre fondo oscuro.
const LogoTile = ({ src, size = 48, dark }) => (
  <View style={{ width: size, height: size, borderRadius: size * 0.3, padding: size * 0.1, backgroundColor: dark ? 'rgba(255,255,255,0.12)' : 'transparent' }}>
    <Image source={src} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
  </View>
);

function Drawer({ open, onClose, g, accent, onExit }) {
  const { t, dark } = useTheme();
  const x = useRef(new Animated.Value(-300)).current;
  const [vis, setVis] = useState(false);
  useEffect(() => {
    if (open) { setVis(true); Animated.timing(x, { toValue: 0, duration: 240, useNativeDriver: true }).start(); }
    else Animated.timing(x, { toValue: -300, duration: 200, useNativeDriver: true }).start(() => setVis(false));
  }, [open]);
  if (!vis) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 60 }]}>
      <Pressable onPress={onClose} accessibilityLabel="Cerrar menú" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.55)' }]} />
      <Animated.View style={{ width: 280, height: '100%', backgroundColor: t.card, borderRightWidth: 1, borderRightColor: accent + '44', paddingTop: TOP + 8, paddingHorizontal: 24, transform: [{ translateX: x }] }}>
        <LogoTile src={g.logo} size={88} dark={dark} />
        <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.fg, marginTop: 16 }}>{g.name}</Text>
        <View style={{ width: 40, height: 3, borderRadius: 2, backgroundColor: accent, marginTop: 12 }} />
        <Pressable onPress={onExit} accessibilityRole="button" style={{ marginTop: 'auto', marginBottom: 36, flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: t.line }}>
          <Ionicons name="log-out-outline" size={22} color={accent} />
          <Text style={{ marginLeft: 12, fontSize: 16, fontWeight: '600', color: t.fg }}>Salir</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function Section({ g, admin, label, onBack }) {
  const { t, dark } = useTheme();
  const [tab, setTab] = useState(g.menu[0].key);
  const [menu, setMenu] = useState(false);
  const item = g.menu.find((i) => i.key === tab);
  const accent = dark ? g.dark : g.light;
  return (
    <Backdrop accent={accent} t={t} dark={dark}>
      <View style={[COL, { paddingTop: TOP, paddingLeft: 20, paddingRight: 84, flexDirection: 'row', alignItems: 'center' }]}>
        <Pressable onPress={() => setMenu(true)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Abrir menú" style={{ marginRight: 10 }}>
          <Ionicons name="menu" size={30} color={accent} />
        </Pressable>
        <LogoTile src={g.logo} dark={dark} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text numberOfLines={1} style={{ fontFamily: SERIF, fontSize: 19, color: t.fg }}>{g.name}</Text>
          <Text style={{ fontSize: 12, color: t.sub, marginTop: 2 }}>{label}</Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={[COL, { padding: 24 }]}>
        {admin && (
          <View style={{ alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, backgroundColor: accent + '22', marginBottom: 16 }}>
            <Text style={{ color: accent, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>MODO ADMINISTRADOR</Text>
          </View>
        )}
        <View style={{ backgroundColor: t.card, borderRadius: 28, borderWidth: 1, borderColor: accent + '33', padding: 24, overflow: 'hidden', shadowColor: accent, shadowOpacity: dark ? 0.3 : 0.15, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 3 }}>
          <Waves accent={accent} dark={dark} opacity={dark ? 0.45 : 0.3} />
          <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: accent + '26', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={item.icon} size={26} color={accent} />
          </View>
          <Text style={{ fontFamily: SERIF, fontSize: 32, color: t.fg, marginTop: 20 }}>{item.title}</Text>
          <View style={{ width: 40, height: 3, borderRadius: 2, backgroundColor: accent, marginTop: 12 }} />
          <Text style={{ fontSize: 16, lineHeight: 24, color: t.sub, marginTop: 16 }}>{item.desc}</Text>
        </View>
        <View style={{ marginTop: 16, padding: 18, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: t.line, flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={admin ? 'create-outline' : 'hourglass-outline'} size={20} color={t.sub} />
          <Text style={{ flex: 1, marginLeft: 12, fontSize: 14, lineHeight: 20, color: t.sub }}>
            {admin ? 'Aquí podrás editar este contenido.' : 'Aún no hay nada publicado aquí.'}
          </Text>
        </View>
      </ScrollView>
      <View style={[COL, { padding: 16, paddingBottom: 28 }]}>
        <Spotlight items={g.menu} active={tab} onChange={setTab} accent={accent} t={t} />
      </View>
      <Drawer open={menu} onClose={() => setMenu(false)} g={g} accent={accent} onExit={() => { setMenu(false); onBack(); }} />
    </Backdrop>
  );
}

function Root() {
  const { t, dark } = useTheme();
  const [screen, setScreen] = useState('intro');
  const [admin, setAdmin] = useState(false);
  const [club, setClub] = useState(null);
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(null);
  const central = GROUPS.central;
  const cAccent = dark ? central.dark : central.light;
  const dAccent = dark ? DELFINES.dark : DELFINES.light;

  // Idioma español y sin traducción automática (web).
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const d = document;
    d.documentElement.lang = 'es';
    d.documentElement.setAttribute('translate', 'no');
    let m = d.querySelector('meta[name="google"]');
    if (!m) { m = d.createElement('meta'); m.name = 'google'; d.head.appendChild(m); }
    m.content = 'notranslate';
    d.title = 'Adventista Central';
  }, []);
  useEffect(() => { if (Platform.OS === 'web') document.body.style.backgroundColor = t.bg; }, [t.bg]);
  useEffect(() => {
    fetch(API_URL + '/api/health').then((r) => setOnline(r.ok)).catch(() => setOnline(false));
  }, []);

  const login = async () => {
    if (busy || !pass) return;
    setBusy(true); setErr('');
    try {
      const r = await fetch(API_URL + '/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass }) });
      if (r.status === 401) setErr('Contraseña incorrecta');
      else if (!r.ok) setErr('Error del servidor, intenta de nuevo');
      else { const d = await r.json(); setAdmin(d.role === 'admin'); setPass(''); setScreen('home'); }
    } catch { setErr('No se pudo conectar con el servidor'); }
    setBusy(false);
  };

  const isIntro = screen === 'intro' || screen === 'clubIntro';
  let accent = cAccent;
  let body;
  if (screen === 'intro') body = <Intro logo={central.logo} name="Adventista Central" accent="#E0B13A" onDone={() => setScreen('login')} />;
  else if (screen === 'clubIntro') body = <Intro logo={DELFINES_LOGO} name="Club Delfines" accent="#3FC1E8" onDone={() => setScreen('clubs')} />;
  else if (screen === 'home') body = <Section g={central} admin={admin} label={admin ? 'Administrador' : 'Miembro'} onBack={() => setScreen('login')} />;
  else if (screen === 'club') { accent = dark ? GROUPS[club].dark : GROUPS[club].light; body = <Section key={club} g={GROUPS[club]} admin={false} label="Club Delfines" onBack={() => setScreen('clubs')} />; }
  else if (screen === 'clubs') { accent = dAccent; body = (
    <Backdrop accent={dAccent} t={t} dark={dark}>
      <ScrollView contentContainerStyle={[COL, { padding: 24, paddingTop: TOP + 24, flexGrow: 1 }]}>
        <LogoTile src={DELFINES_LOGO} size={120} dark={false} />
        <Text style={{ fontFamily: SERIF, fontSize: 34, color: t.fg, marginTop: 8 }}>Club Delfines</Text>
        <Text style={{ color: t.sub, fontSize: 16, marginTop: 6, marginBottom: 28 }}>Elige tu club</Text>
        {CLUBS.map((k) => {
          const g = GROUPS[k]; const a = dark ? g.dark : g.light;
          return (
            <Pressable key={k} onPress={() => { setClub(k); setScreen('club'); }} accessibilityRole="button" accessibilityLabel={g.name}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', padding: 16, paddingLeft: 22, marginBottom: 14, borderRadius: 22, borderWidth: 1, borderColor: a + '44', backgroundColor: t.card, overflow: 'hidden', opacity: pressed ? 0.8 : 1, shadowColor: a, shadowOpacity: dark ? 0.25 : 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 2 })}>
              <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: a }} />
              <LogoTile src={g.logo} size={60} dark={false} />
              <Text style={{ flex: 1, marginLeft: 16, fontFamily: SERIF, fontSize: 22, color: t.fg }}>{g.name}</Text>
              <Ionicons name="chevron-forward" size={20} color={t.sub} />
            </Pressable>
          );
        })}
        <Pressable onPress={() => setScreen('login')} style={{ marginTop: 'auto', alignSelf: 'center', padding: 12 }}>
          <Text style={{ color: t.sub, fontSize: 15 }}>Volver</Text>
        </Pressable>
      </ScrollView>
    </Backdrop>); }
  else body = (
    <Backdrop accent={cAccent} t={t} dark={dark}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20, paddingTop: TOP + 40 }}>
          <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', borderRadius: 32, overflow: 'hidden', borderWidth: 1, borderColor: cAccent + '55', backgroundColor: dark ? '#050506' : '#FFFFFF', shadowColor: cAccent, shadowOpacity: dark ? 0.45 : 0.25, shadowRadius: 36, shadowOffset: { width: 0, height: 10 }, elevation: 8 }}>
            <Waves accent={cAccent} dark={dark} />
            <LinearGradient pointerEvents="none" colors={[dark ? 'rgba(5,5,6,0.0)' : 'rgba(255,255,255,0)', dark ? 'rgba(5,5,6,0.55)' : 'rgba(255,255,255,0.7)']} style={StyleSheet.absoluteFill} />
            <View style={{ padding: 28, paddingTop: 36 }}>
              <View style={{ alignSelf: 'center' }}><LogoTile src={central.logo} size={132} dark={dark} /></View>
              <Text style={{ fontFamily: SERIF, fontSize: 25, letterSpacing: 5, color: t.fg, textAlign: 'center', marginTop: 16 }}>ADVENTISTA CENTRAL</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', letterSpacing: 4, color: cAccent, textAlign: 'center', marginTop: 10 }}>ACCESO DE MIEMBROS</Text>
              <View style={{ marginTop: 28, flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: err ? t.danger : 'transparent', backgroundColor: t.field, borderRadius: 16, paddingHorizontal: 18 }}>
                <TextInput value={pass} onChangeText={(v) => { setPass(v); if (err) setErr(''); }} secureTextEntry={!show} placeholder="Tu contraseña" placeholderTextColor={t.sub} autoCapitalize="none" autoCorrect={false} onSubmitEditing={login}
                  style={{ flex: 1, paddingVertical: 16, fontSize: 17, color: t.fg, outlineStyle: 'none' }} />
                <Pressable onPress={() => setShow(!show)} hitSlop={10} accessibilityLabel={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                  <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={22} color={t.sub} />
                </Pressable>
              </View>
              <Text accessibilityLiveRegion="polite" style={{ color: t.danger, fontSize: 14, minHeight: 22, marginTop: 8 }}>{err}</Text>
              <Pressable onPress={login} disabled={busy || !pass} accessibilityRole="button" style={{ opacity: pass ? 1 : 0.55, marginTop: 6 }}>
                <LinearGradient colors={[cAccent, shade(cAccent, -0.35)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 30, paddingVertical: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  {busy ? <ActivityIndicator color={dark ? '#1A1300' : '#fff'} /> : (
                    <>
                      <Text style={{ color: dark ? '#1A1300' : '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 3 }}>CONTINUAR</Text>
                      <View style={{ width: 30, height: 30, borderRadius: 15, marginLeft: 14, backgroundColor: 'rgba(255,255,255,0.28)', alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="arrow-forward" size={16} color={dark ? '#1A1300' : '#fff'} />
                      </View>
                    </>)}
                </LinearGradient>
              </Pressable>
              <View style={{ height: 1, backgroundColor: t.line, marginTop: 30, marginBottom: 24 }} />
              <Pressable onPress={() => setScreen('clubIntro')} accessibilityRole="button" style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', borderRadius: 30, borderWidth: 1, borderColor: t.line, backgroundColor: dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)', paddingVertical: 10, paddingHorizontal: 22 }}>
                <Image source={DELFINES_LOGO} style={{ width: 28, height: 28, marginRight: 10 }} resizeMode="contain" />
                <Text style={{ color: cAccent, fontSize: 15, fontWeight: '700' }}>Acceso Club Delfines</Text>
              </Pressable>
            </View>
          </View>
          <View style={{ alignSelf: 'center', marginTop: 22, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 18, borderRadius: 30, borderWidth: 1, borderColor: cAccent + '88' }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, marginRight: 10, backgroundColor: online === null ? '#E0B13A' : online ? '#34C759' : '#FF453A' }} />
            <Text style={{ color: t.fg, fontSize: 15 }}>{online === null ? 'Conectando…' : online ? 'En línea' : 'Sin conexión'}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Backdrop>
  );
  return (
    <>
      <StatusBar barStyle={isIntro || dark ? 'light-content' : 'dark-content'} />
      {body}
      {!isIntro && <ThemeToggle accent={accent} />}
    </>
  );
}

export default function App() {
  return <ThemeProvider><Root /></ThemeProvider>;
}
