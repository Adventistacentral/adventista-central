import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, Image, ScrollView, StatusBar, KeyboardAvoidingView, Platform, Animated, Easing, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Intro from './src/Intro';
import Spotlight from './src/Spotlight';
import ThemeToggle from './src/ThemeToggle';
import Backdrop from './src/Backdrop';
import FadeIn from './src/FadeIn';
import Press from './src/Press';
import GoldCard from './src/GoldCard';
import GoldButton from './src/GoldButton';
import { ThemeProvider, useTheme, TOP, GOLD } from './src/theme';
import { API_URL, GROUPS, CLUBS, SERIF, DELFINES_LOGO } from './src/data';

const COL = { width: '100%', maxWidth: 520, alignSelf: 'center' };

// Logo con base suave para que se lea bien sobre fondo oscuro.
const LogoTile = ({ src, size = 48, dark }) => (
  <View style={{ width: size, height: size, borderRadius: size * 0.28, padding: size * 0.1, backgroundColor: dark ? 'rgba(255,255,255,0.10)' : 'transparent' }}>
    <Image source={src} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
  </View>
);
const Dot = ({ color, size = 8 }) => <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;

function Drawer({ open, onClose, g, dot, onExit }) {
  const { t, dark } = useTheme();
  const x = useRef(new Animated.Value(-300)).current;
  const [vis, setVis] = useState(false);
  useEffect(() => {
    if (open) { setVis(true); Animated.timing(x, { toValue: 0, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }
    else Animated.timing(x, { toValue: -300, duration: 200, useNativeDriver: true }).start(() => setVis(false));
  }, [open]);
  if (!vis) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 60 }]}>
      <Pressable onPress={onClose} accessibilityLabel="Cerrar menú" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
      <Animated.View style={{ width: 280, height: '100%', backgroundColor: t.card, borderRightWidth: 1, borderRightColor: t.line, paddingTop: TOP + 8, paddingHorizontal: 24, transform: [{ translateX: x }] }}>
        <LogoTile src={g.logo} size={80} dark={dark} />
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 18 }}>
          <Dot color={dot} />
          <Text style={{ fontFamily: SERIF, fontSize: 22, color: t.fg, marginLeft: 10 }}>{g.name}</Text>
        </View>
        <Press onPress={onExit} accessibilityRole="button" style={{ marginTop: 'auto', marginBottom: 36, flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: t.line }}>
          <Ionicons name="log-out-outline" size={20} color={t.fg} />
          <Text style={{ marginLeft: 12, fontSize: 16, fontWeight: '600', color: t.fg }}>Salir</Text>
        </Press>
      </Animated.View>
    </View>
  );
}

function Section({ g, admin, label, onBack }) {
  const { t: base, dark } = useTheme();
  const t = { ...base, accent: dark ? g.dark : g.light }; // el color del grupo reemplaza al dorado
  const [tab, setTab] = useState(g.menu[0].key);
  const [menu, setMenu] = useState(false);
  const item = g.menu.find((i) => i.key === tab);
  const dot = dark ? g.dark : g.light;
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [tab]);
  return (
    <Backdrop t={t} accent={t.accent}>
      <FadeIn distance={-8} style={[COL, { paddingTop: TOP, paddingLeft: 20, paddingRight: 84, flexDirection: 'row', alignItems: 'center' }]}>
        <Pressable onPress={() => setMenu(true)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Abrir menú" style={{ marginRight: 10 }}>
          <Ionicons name="menu" size={28} color={t.fg} />
        </Pressable>
        <LogoTile src={g.logo} dark={dark} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text numberOfLines={1} style={{ fontFamily: SERIF, fontSize: 19, color: t.fg }}>{g.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
            <Dot color={dot} size={6} />
            <Text style={{ fontSize: 12, color: t.sub, marginLeft: 6 }}>{label}</Text>
          </View>
        </View>
      </FadeIn>
      <ScrollView contentContainerStyle={[COL, { padding: 24 }]}>
        <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
          {admin && <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700', letterSpacing: 1.5, marginBottom: 14 }}>MODO ADMINISTRADOR</Text>}
          <View style={{ backgroundColor: t.card, borderRadius: 16, borderWidth: 1, borderColor: t.line, padding: 24 }}>
            <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: t.accent + '1F', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={item.icon} size={24} color={t.accent} />
            </View>
            <Text style={{ fontFamily: SERIF, fontSize: 30, color: t.fg, marginTop: 20 }}>{item.title}</Text>
            <View style={{ width: 32, height: 2, backgroundColor: t.accent, marginTop: 12 }} />
            <Text style={{ fontSize: 16, lineHeight: 24, color: t.sub, marginTop: 16 }}>{item.desc}</Text>
          </View>
          <View style={{ marginTop: 14, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: t.line, flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name={admin ? 'create-outline' : 'hourglass-outline'} size={18} color={t.sub} />
            <Text style={{ flex: 1, marginLeft: 12, fontSize: 14, lineHeight: 20, color: t.sub }}>
              {admin ? 'Aquí podrás editar este contenido.' : 'Aún no hay nada publicado aquí.'}
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
      <View style={[COL, { padding: 16, paddingBottom: 28 }]}>
        <Spotlight items={g.menu} active={tab} onChange={setTab} t={t} />
      </View>
      <Drawer open={menu} onClose={() => setMenu(false)} g={g} dot={dot} onExit={() => { setMenu(false); onBack(); }} />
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
  const swap = useRef(new Animated.Value(1)).current;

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
  useEffect(() => { fetch(API_URL + '/api/health').then((r) => setOnline(r.ok)).catch(() => setOnline(false)); }, []);
  // Transición suave al cambiar claro/oscuro.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (Platform.OS === 'web') return; // en web el cambio se expande en círculo
    swap.setValue(0.3);
    Animated.timing(swap, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, [dark]);

  const shakeV = useRef(new Animated.Value(0)).current;
  const shake = () => Animated.sequence([-8, 8, -6, 6, 0].map((v) => Animated.timing(shakeV, { toValue: v, duration: 55, useNativeDriver: true }))).start();

  const login = async () => {
    if (busy) return;
    if (!pass) { setErr('La contraseña es necesaria'); shake(); return; }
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
  let body;
  if (screen === 'intro') body = <Intro logo={central.logo} name="Adventista Central" accent="#E0B13A" onDone={() => setScreen('login')} />;
  else if (screen === 'clubIntro') body = <Intro logo={DELFINES_LOGO} name="Club Delfines" accent="#3FC1E8" onDone={() => setScreen('clubs')} />;
  else if (screen === 'home') body = <Section g={central} admin={admin} label={admin ? 'Administrador' : 'Miembro'} onBack={() => setScreen('login')} />;
  else if (screen === 'club') body = <Section key={club} g={GROUPS[club]} admin={false} label="Club Delfines" onBack={() => setScreen('clubs')} />;
  else if (screen === 'clubs') body = (
    <Backdrop t={t}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: TOP + 40, paddingBottom: 40 }}>
        <FadeIn distance={16}>
          <GoldCard>
            <View style={{ alignSelf: 'center' }}><LogoTile src={DELFINES_LOGO} size={110} dark={false} /></View>
            <Text style={{ fontFamily: SERIF, fontSize: 22, letterSpacing: 3, color: t.fg, textAlign: 'center', marginTop: 14 }}>CLUB DELFINES</Text>
            <Text style={{ fontSize: 12, fontWeight: '700', letterSpacing: 4, color: GOLD, textAlign: 'center', marginTop: 10, marginBottom: 26 }}>ELIGE TU CLUB</Text>
            {CLUBS.map((k, i) => {
              const g = GROUPS[k];
              return (
                <FadeIn key={k} delay={200 + i * 90}>
                  <Press onPress={() => { setClub(k); setScreen('club'); }} accessibilityRole="button" accessibilityLabel={g.name}
                    style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, marginBottom: 12, borderRadius: 30, borderWidth: 1, borderColor: GOLD + '66', backgroundColor: dark ? 'rgba(255,255,255,0.04)' : '#FAFAF7' }}>
                    <Image source={g.logo} style={{ width: 34, height: 34 }} resizeMode="contain" />
                    <Text style={{ flex: 1, marginLeft: 14, fontFamily: SERIF, fontSize: 18, color: t.fg }}>{g.name}</Text>
                    <Dot color={dark ? g.dark : g.light} />
                    <Ionicons name="chevron-forward" size={18} color={t.sub} style={{ marginLeft: 12 }} />
                  </Press>
                </FadeIn>
              );
            })}
            <Pressable onPress={() => setScreen('login')} style={{ alignSelf: 'center', padding: 10, marginTop: 4 }}>
              <Text style={{ color: t.sub, fontSize: 15 }}>Volver</Text>
            </Pressable>
          </GoldCard>
        </FadeIn>
      </ScrollView>
    </Backdrop>
  );
  else body = (
    <Backdrop t={t}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: TOP + 40, paddingBottom: 40 }}>
          <FadeIn distance={16}>
            <GoldCard>
              <View style={{ alignSelf: 'center' }}><LogoTile src={central.logo} size={110} dark={dark} /></View>
              <Text style={{ fontFamily: SERIF, fontSize: 22, letterSpacing: 3, color: t.fg, textAlign: 'center', marginTop: 14 }}>ADVENTISTA CENTRAL</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', letterSpacing: 4, color: GOLD, textAlign: 'center', marginTop: 10 }}>ACCESO DE MIEMBROS</Text>
              <Animated.View style={{ marginTop: 26, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: err ? t.danger : t.line, backgroundColor: t.field, borderRadius: 14, paddingHorizontal: 16, transform: [{ translateX: shakeV }] }}>
                <TextInput value={pass} onChangeText={(v) => { setPass(v); if (err) setErr(''); }} secureTextEntry={!show} placeholder="Tu contraseña" placeholderTextColor={t.sub} autoCapitalize="none" autoCorrect={false} onSubmitEditing={login}
                  style={{ flex: 1, paddingVertical: 15, fontSize: 16, color: t.fg, outlineStyle: 'none' }} />
                <Pressable onPress={() => setShow(!show)} hitSlop={10} accessibilityLabel={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                  <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={t.sub} />
                </Pressable>
              </Animated.View>
              <Text accessibilityLiveRegion="polite" style={{ color: t.danger, fontSize: 14, minHeight: 22, marginTop: 8, marginBottom: 4 }}>{err}</Text>
              <GoldButton label="CONTINUAR" onPress={login} busy={busy} />
              <View style={{ height: 1, backgroundColor: t.line, marginTop: 26, marginBottom: 20 }} />
              <Press onPress={() => setScreen('clubIntro')} accessibilityRole="button"
                style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', borderRadius: 30, borderWidth: 1, borderColor: GOLD + '66', paddingVertical: 10, paddingHorizontal: 22 }}>
                <Image source={DELFINES_LOGO} style={{ width: 26, height: 26, marginRight: 10 }} resizeMode="contain" />
                <Text style={{ color: t.accent, fontSize: 15, fontWeight: '700' }}>Acceso Club Delfines</Text>
              </Press>
            </GoldCard>
          </FadeIn>
          <FadeIn delay={400} style={{ alignSelf: 'center', marginTop: 26 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 18, borderRadius: 30, borderWidth: 1, borderColor: GOLD + '88' }}>
              <Dot color={online === null ? '#E0B13A' : online ? '#34C759' : '#FF453A'} size={8} />
              <Text style={{ color: t.fg, fontSize: 14, marginLeft: 10 }}>{online === null ? 'Conectando…' : online ? 'En línea' : 'Sin conexión'}</Text>
            </View>
          </FadeIn>
        </ScrollView>
      </KeyboardAvoidingView>
    </Backdrop>
  );
  return (
    <View style={{ flex: 1, backgroundColor: isIntro ? (dark ? '#141416' : '#EEF0F3') : t.bg }}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <Animated.View style={{ flex: 1, opacity: isIntro ? 1 : swap }}>{body}</Animated.View>
      {!isIntro && <ThemeToggle accent={screen === 'club' ? (dark ? GROUPS[club].dark : GROUPS[club].light) : undefined} />}
    </View>
  );
}

export default function App() {
  return <ThemeProvider><Root /></ThemeProvider>;
}
