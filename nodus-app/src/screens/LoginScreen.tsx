import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/store/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Campos vazios', 'Por favor, preencha todos os campos.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Senha fraca', 'A senha precisa ter no mínimo 6 caracteres.');
      return;
    }

    try {
      setLoading(true);
      if (isSignUp) {
        await signUp(email.trim(), password);
        Alert.alert('Sucesso', 'Conta criada com sucesso!');
      } else {
        await signIn(email.trim(), password);
      }
    } catch (error: any) {
      console.error(error);
      let errMsg = 'Tente novamente.';
      if (error?.code === 'auth/invalid-email') errMsg = 'E-mail inválido.';
      else if (error?.code === 'auth/user-not-found') errMsg = 'Usuário não encontrado.';
      else if (error?.code === 'auth/wrong-password') errMsg = 'Senha incorreta.';
      else if (error?.code === 'auth/email-already-in-use') errMsg = 'Este e-mail já está sendo utilizado.';
      
      Alert.alert('Erro ao entrar', errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Ambient Glows */}
      <View style={[styles.ambientGlow, styles.glowTopLeft]} />
      <View style={[styles.ambientGlow, styles.glowBottomRight]} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, width: '100%' }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Brand Identity */}
          <View style={styles.header}>
            <Image
              source={require('../../assets/icon_clean.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text style={styles.appName}>Nodus</Text>
            <Text style={styles.tagline}>Sua economia em um único centro</Text>
          </View>

          {/* Bento-style Form Card */}
          <View style={styles.bentoCard}>
            <Text style={styles.formTitle}>
              {isSignUp ? 'Criar Nova Conta' : 'Entrar na Conta'}
            </Text>

            {/* Email field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>E-mail</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: seuemail@provedor.com"
                  placeholderTextColor="#908fa0"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={setEmail}
                />
                <MaterialIcons name="alternate-email" size={20} color="#c0c1ff" style={styles.inputIcon} />
              </View>
            </View>

            {/* Password field */}
            <View style={styles.fieldGroup}>
              <View style={styles.passwordHeader}>
                <Text style={styles.fieldLabel}>Senha</Text>
                {!isSignUp && (
                  <TouchableOpacity onPress={() => Alert.alert('Recuperar Senha', 'Funcionalidade de redefinição de senha em desenvolvimento.')}>
                    <Text style={styles.forgotText}>Esqueceu?</Text>
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Mínimo 6 caracteres"
                  placeholderTextColor="#908fa0"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeButton} 
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <MaterialIcons name={showPassword ? "visibility" : "visibility-off"} size={20} color="#908fa0" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Action button */}
            <TouchableOpacity
              style={[styles.primaryButton, loading && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.9}
            >
              {loading ? (
                <ActivityIndicator color="#0b1326" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isSignUp ? 'Cadastrar' : 'Entrar'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Toggle View Mode */}
          <TouchableOpacity
            onPress={() => setIsSignUp(!isSignUp)}
            style={styles.switchLink}
            activeOpacity={0.7}
          >
            <Text style={styles.switchText}>
              {isSignUp ? 'Já tem uma conta? ' : 'Não tem uma conta? '}
              <Text style={styles.switchBold}>{isSignUp ? 'Faça login' : 'Cadastre-se'}</Text>
            </Text>
          </TouchableOpacity>

          {/* Bottom Decors */}
          <View style={styles.bottomDecor}>
            <View style={styles.decorBarGroup}>
              <View style={styles.decorBarLong} />
              <View style={styles.decorBarShort} />
            </View>
            <Text style={styles.decorText}>EST. 2026 • NODUS INTEL</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1326', // Deep background
    width: '100%',
  },
  ambientGlow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#6366F1',
    opacity: 0.1,
  },
  glowTopLeft: {
    top: -100,
    left: -100,
    width: 250,
    height: 250,
  },
  glowBottomRight: {
    bottom: -150,
    right: -150,
    width: 350,
    height: 350,
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoImage: {
    width: 80,
    height: 80,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#dae2fd',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
    color: '#c7c4d7',
    maxWidth: 280,
    textAlign: 'center',
  },
  bentoCard: {
    width: '100%',
    backgroundColor: '#171f33', // surface-container
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155', // crisp-edge
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#dae2fd',
    marginBottom: 20,
    textAlign: 'center',
  },
  fieldGroup: {
    marginBottom: 16,
    gap: 4,
  },
  passwordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#c7c4d7', // on-surface-variant
    marginLeft: 2,
  },
  forgotText: {
    fontSize: 10,
    color: '#8083ff', // primary-container
    fontWeight: '600',
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    backgroundColor: '#0b1326', // surface-dim
    borderColor: '#464554', // outline-variant
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 48,
    color: '#dae2fd',
    fontSize: 14,
  },
  inputIcon: {
    position: 'absolute',
    right: 16,
    fontSize: 16,
    color: '#464554',
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    padding: 4,
  },
  primaryButton: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#0b1326',
    fontWeight: '700',
    fontSize: 16,
  },
  biometricDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#464554',
    opacity: 0.3,
  },
  dividerText: {
    fontSize: 10,
    color: '#464554',
    fontWeight: '600',
    paddingHorizontal: 12,
    letterSpacing: 1.5,
  },
  biometricGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  biometricBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#222a3d', // surface-container-high
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    gap: 8,
  },
  biometricIcon: {
    fontSize: 16,
  },
  biometricBtnText: {
    fontSize: 12,
    color: '#c7c4d7',
    fontWeight: '500',
  },
  switchLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  switchText: {
    fontSize: 13,
    color: '#c7c4d7',
  },
  switchBold: {
    fontWeight: '700',
    color: '#6366F1',
  },
  bottomDecor: {
    marginTop: 40,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    opacity: 0.4,
  },
  decorBarGroup: {
    gap: 4,
  },
  decorBarLong: {
    height: 4,
    width: 48,
    backgroundColor: '#c0c1ff',
    borderRadius: 2,
  },
  decorBarShort: {
    height: 4,
    width: 32,
    backgroundColor: '#c0c1ff',
    opacity: 0.4,
    borderRadius: 2,
  },
  decorText: {
    fontSize: 10,
    color: '#464554',
    fontWeight: '600',
    letterSpacing: -0.2,
  },
});
