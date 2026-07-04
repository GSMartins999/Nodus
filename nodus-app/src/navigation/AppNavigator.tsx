import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text, View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { MainTabParamList, RootStackParamList, SettingsStackParamList } from '@/types';

// Screens
import DashboardScreen from '@/screens/DashboardScreen';
import TransactionsScreen from '@/screens/TransactionsScreen';
import AlertsScreen from '@/screens/AlertsScreen';
import ImportScreen from '@/screens/ImportScreen';
import SettingsScreen from '@/screens/SettingsScreen';
import LoginScreen from '@/screens/LoginScreen';
import TransactionDetailScreen from '@/screens/TransactionDetailScreen';
import CategoriesScreen from '@/screens/CategoriesScreen';
import RulesScreen from '@/screens/RulesScreen';
import AccountScreen from '@/screens/AccountScreen';
import { usePendingReview } from '@/hooks/useDatabase';
import { useAuth } from '@/store/AuthContext';

// ─── Custom Tab Item Component ────────────────────────────────────────────────
function CustomTabItem({ iconName, label, focused, badge }: { iconName: keyof typeof MaterialIcons.glyphMap; label: string; focused: boolean; badge?: number }) {
  const iconColor = focused ? '#dde1ff' : '#94A3B8';
  const iconSize = 22;

  if (focused) {
    return (
      <View style={styles.activeTabCapsule}>
        <MaterialIcons name={iconName} size={iconSize} color={iconColor} />
        <Text allowFontScaling={false} numberOfLines={1} style={styles.activeTabLabel}>{label}</Text>
        {badge !== undefined && badge > 0 && (
          <View style={styles.badgeContainer}>
            <Text allowFontScaling={false} style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
    );
  }
  return (
    <View style={styles.inactiveTab}>
      <MaterialIcons name={iconName} size={iconSize} color={iconColor} style={{ opacity: 0.7 }} />
      <Text allowFontScaling={false} numberOfLines={1} style={styles.inactiveTabLabel}>{label}</Text>
      {badge !== undefined && badge > 0 && (
        <View style={[styles.badgeContainer, styles.badgeInactive]}>
          <Text allowFontScaling={false} style={styles.badgeText}>{badge}</Text>
        </View>
      )}
    </View>
  );
}

// ─── Settings Stack ───────────────────────────────────────────────────────────
const SettingsStack = createStackNavigator<SettingsStackParamList>();

function SettingsNavigator() {
  return (
    <SettingsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0F172A' },
        headerTintColor: '#A5B4FC',
        headerTitleStyle: { color: '#F1F5F9', fontWeight: '700' },
      }}
    >
      <SettingsStack.Screen name="SettingsHome" component={SettingsScreen} options={{ headerShown: false }} />
      <SettingsStack.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Categorias' }} />
      <SettingsStack.Screen name="Rules" component={RulesScreen} options={{ title: 'Regras de Classificação' }} />
      <SettingsStack.Screen name="Account" component={AccountScreen} options={{ title: 'Minha Conta' }} />
    </SettingsStack.Navigator>
  );
}

// ─── Main Tab Navigator ───────────────────────────────────────────────────────
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainNavigator() {
  const { count } = usePendingReview();
  const insets = useSafeAreaInsets();

  const tabHeight = 56 + (insets.bottom > 0 ? insets.bottom : 12);
  const paddingBottom = insets.bottom > 0 ? insets.bottom : 12;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#171f33', // surface-container
          borderTopColor: '#334155', // outline-variant / crisp-edge
          borderTopWidth: 1,
          height: tabHeight,
          paddingTop: 8,
          paddingBottom: paddingBottom,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => <CustomTabItem iconName="dashboard" label="Dashboard" focused={focused} />
        }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{
          tabBarIcon: ({ focused }) => <CustomTabItem iconName="receipt" label="Transações" focused={focused} />
        }}
      />
      <Tab.Screen
        name="Alerts"
        component={AlertsScreen}
        options={{
          tabBarIcon: ({ focused }) => <CustomTabItem iconName="notifications" label="Alertas" focused={focused} badge={count} />
        }}
      />
      <Tab.Screen
        name="Import"
        component={ImportScreen}
        options={{
          tabBarIcon: ({ focused }) => <CustomTabItem iconName="cloud-upload" label="Importar" focused={focused} />
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          tabBarIcon: ({ focused }) => <CustomTabItem iconName="settings" label="Config" focused={focused} />
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Root Stack ───────────────────────────────────────────────────────────────
const RootStack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <RootStack.Screen name="Main" component={MainNavigator} />
          <RootStack.Screen
            name="TransactionDetail"
            component={TransactionDetailScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              title: 'Detalhes',
              headerStyle: { backgroundColor: '#0F172A' },
              headerTintColor: '#A5B4FC',
              headerTitleStyle: { color: '#F1F5F9' },
            }}
          />
        </>
      ) : (
        <RootStack.Screen name="Login" component={LoginScreen} />
      )}
    </RootStack.Navigator>
  );
}

const styles = StyleSheet.create({
  activeTabCapsule: {
    backgroundColor: '#334282', // secondary-container
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    minWidth: 64,
  },
  activeTabLabel: {
    fontSize: 9,
    color: '#dde1ff',
    fontWeight: '700',
    marginTop: 2,
  },
  inactiveTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  inactiveTabLabel: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 4,
  },
  badgeContainer: {
    position: 'absolute',
    top: -4,
    right: 4,
    backgroundColor: '#ffb4ab',
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: '#171f33',
  },
  badgeInactive: {
    top: -6,
    right: -10,
  },
  badgeText: {
    color: '#690005',
    fontSize: 8,
    fontWeight: '800',
  },
});
