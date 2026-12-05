import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { BrandLogo } from '@/components/common/BrandLogo';
import { BottomWave } from '@/components/common/BrandWaves';
import { COLORS } from '@/constants/theme';
import { MobileStoreProvider } from '@/lib/store';

const queryClient = new QueryClient();

function BootSplash() {
  return (
    <View style={styles.splashContainer}>
      <AmbientBackground />
      <BrandLogo size={120} />
    </View>
  );
}

function BootLoading({ onDone }: { onDone: () => void }) {
  const anim = useRef(new Animated.Value(0.56)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 1250,
      useNativeDriver: false,
    }).start();

    const t = setTimeout(onDone, 1400);
    return () => clearTimeout(t);
  }, [anim, onDone]);

  const widthInterpolated = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.splashContainer}>
      <AmbientBackground />
      <View style={styles.loadingCenter}>
        <BrandLogo size={96} />
        <Text style={styles.brand}>STACK FELLOWS</Text>
        <Text style={styles.sub}>C O M P A N Y   O S</Text>

        <View style={styles.track}>
          <Animated.View style={{ width: widthInterpolated, height: '100%' }}>
            <LinearGradient
              colors={[COLORS.magenta, COLORS.deepPurple]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.fill}
            />
          </Animated.View>
        </View>
      </View>
      <BottomWave />
    </View>
  );
}

export default function RootLayout() {
  const [bootStage, setBootStage] = useState<'splash' | 'loading' | 'ready'>('splash');

  useEffect(() => {
    const t = setTimeout(() => {
      setBootStage('loading');
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <MobileStoreProvider>
          <StatusBar style="dark" />
          <View
            style={{
              flex: 1,
              backgroundColor: Platform.OS === 'web' ? '#F7F7F9' : '#FFFFFF',
            }}
          >
            <View
              style={{
                flex: 1,
                width: '100%',
                maxWidth: Platform.OS === 'web' ? 430 : undefined,
                alignSelf: 'center',
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
              }}
            >
              {bootStage === 'splash' ? (
                <BootSplash />
              ) : bootStage === 'loading' ? (
                <BootLoading onDone={() => setBootStage('ready')} />
              ) : (
                <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }} />
              )}
            </View>
          </View>
        </MobileStoreProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCenter: {
    alignItems: 'center',
    marginBottom: 75,
  },
  brand: {
    marginTop: 18,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.textPrimary,
  },
  sub: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 3.2,
    color: COLORS.textSecondary,
  },
  track: {
    marginTop: 34,
    width: 204,
    height: 7,
    borderRadius: 99,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
    borderRadius: 99,
  },
});
