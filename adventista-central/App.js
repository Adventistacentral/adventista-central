import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Image, ScrollView, useColorScheme, ActivityIndicator, StatusBar, KeyboardAvoidingView, Platform } from 'react-native';
import Intro from './src/Intro';
import Spotlight from './src/Spotlight';
import { API_URL, GROUPS, CLUBS, SERIF, DELFINES_LOGO, themeFor } from './src/data';

function Section({ g, t, dark, admin, onBack }) {
  const [tab, setTab] = useState(g.menu[0].key);
  const item = g.menu.find((i) => i.key === tab);
  const accent = dark ? g.dark : g.light;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: 56, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center' }}>
        <Image source={g.logo} style={{ width: 44, height: 44 }} resizeMode="contain" />
        <Text style={{ flex: 1, marginLeft: 12, fontFamily: SERIF, fontSize: 20, color: t.fg }}>{g.name}</Text>
        <Pressable onPress={onBack}><Text style={{ color: accent, fontSize: 15 }}>Salir</Text></Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        {admin && <Text style={{ color: accent, fontSize: 13, marginTop: 8 }}>Modo administrador</Text>}
        <Text style={{ fontFamily: SERIF, fontSize: 34, color: t.fg, marginTop: 24 }}>{item.title}</Text>
        <View style={{ width: 40, height: 3, backgroundColor: accent, marginTop: 12 }} />
        <Text style={{ fontSize: 16, lineHeight: 24, color: t.sub, marginTop: 16 }}>{item.desc}</Text>
        <Text style={{ fontSize: 14, color: t.sub, marginTop: 24 }}>
          {admin ? 'Aquí podrás editar este contenido.' : 'Aún no hay nada publicado aquí.'}
        </Text>
      </ScrollView>
      <View style={{ padding: 16, paddingBottom: 28 }}>
        <Spotlight items={g.menu} active={tab} onChange={setTab} accent={accent} t={t} />
      </View>
    </View>
  );
}

export default function App() {
  const dark = useColorScheme() === 'dark';
  const t = themeFor(dark);
  const [screen, setScreen] = useState('intro');
  const [admin, setAdmin] = useState(false);
  const [club, setClub] = useState(null);
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const central = GROUPS.central;
  const cAccent = dark ? central.dark : central.light;

  const login = async () => {
    setBusy(true); setErr('');
    try {
      const r = await fetch(API_URL + '/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass }) });
      if (r.status === 401) setErr('Contraseña incorrecta');
      else if (!r.ok) setErr('Error del servidor, intenta de nuevo');
      else { const d = await r.json(); setAdmin(d.role === 'admin'); setPass(''); setScreen('home'); }
    } catch { setErr('No se pudo conectar con el servidor'); }
    setBusy(false);
  };

  let body;
  if (screen === 'intro') body = <Intro logo={central.logo} name="Adventista Central" accent="#E0B13A" onDone={() => setScreen('login')} />;
  else if (screen === 'clubIntro') body = <Intro logo={DELFINES_LOGO} name="Club Delfines" accent="#3FC1E8" onDone={() => setScreen('clubs')} />;
  else if (screen === 'home') body = <Section g={central} t={t} dark={dark} admin={admin} onBack={() => setScreen('login')} />;
  else if (screen === 'club') body = <Section key={club} g={GROUPS[club]} t={t} dark={dark} admin={false} onBack={() => setScreen('clubs')} />;
  else if (screen === 'clubs') body = (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 24, paddingTop: 72 }}>
      <Image source={DELFINES_LOGO} style={{ width: 120, height: 100, alignSelf: 'center', marginBottom: 12 }} resizeMode="contain" />
      <Text style={{ fontFamily: SERIF, fontSize: 34, color: t.fg }}>Club Delfines</Text>
      <Text style={{ color: t.sub, fontSize: 16, marginTop: 6, marginBottom: 28 }}>Elige tu club</Text>
      {CLUBS.map((k) => {
        const g = GROUPS[k]; const a = dark ? g.dark : g.light;
        return (
          <Pressable key={k} onPress={() => { setClub(k); setScreen('club'); }}
            style={{ flexDirection: 'row', alignItems: 'center', padding: 16, marginBottom: 14, borderRadius: 18, borderWidth: 1, borderColor: t.line, borderLeftWidth: 5, borderLeftColor: a }}>
            <Image source={g.logo} style={{ width: 56, height: 56 }} resizeMode="contain" />
            <Text style={{ flex: 1, marginLeft: 16, fontFamily: SERIF, fontSize: 22, color: t.fg }}>{g.name}</Text>
          </Pressable>
        );
      })}
      <Pressable onPress={() => setScreen('login')} style={{ marginTop: 'auto', alignSelf: 'center', padding: 12 }}>
        <Text style={{ color: t.sub, fontSize: 15 }}>Volver</Text>
      </Pressable>
    </View>
  );
  else body = (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg, padding: 28, justifyContent: 'center' }}>
      <Image source={central.logo} style={{ width: 150, height: 150, alignSelf: 'center' }} resizeMode="contain" />
      <Text style={{ fontFamily: SERIF, fontSize: 30, color: t.fg, textAlign: 'center', marginTop: 20 }}>Adventista Central</Text>
      <TextInput value={pass} onChangeText={setPass} secureTextEntry placeholder="Contraseña" placeholderTextColor={t.sub} autoCapitalize="none" onSubmitEditing={login}
        style={{ marginTop: 32, borderBottomWidth: 1.5, borderBottomColor: err ? '#C0392B' : t.line, paddingVertical: 12, fontSize: 18, color: t.fg }} />
      <Text style={{ color: '#C0392B', fontSize: 14, minHeight: 22, marginTop: 8 }}>{err}</Text>
      <Pressable onPress={login} disabled={busy || !pass} style={{ backgroundColor: cAccent, opacity: pass ? 1 : 0.5, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 8 }}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={{ color: dark ? '#000' : '#fff', fontSize: 17, fontWeight: '600' }}>Entrar</Text>}
      </Pressable>
      <Pressable onPress={() => setScreen('clubIntro')} style={{ marginTop: 40, borderRadius: 14, borderWidth: 1, borderColor: t.line, paddingVertical: 15, alignItems: 'center' }}>
        <Text style={{ color: t.fg, fontSize: 16 }}>Acceso Club Delfines</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
  return (<><StatusBar barStyle={screen.includes('ntro') || dark ? 'light-content' : 'dark-content'} />{body}</>);
}
