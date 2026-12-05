import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { BrandLogo } from '@/components/common/BrandLogo';
import { BottomWave } from '@/components/common/BrandWaves';
import { COLORS } from '@/constants/theme';

export default function AppLoadingScreen() {
  const router = useRouter();
  const anim = useRef(new Animated.Value(0.56)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 1300,
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(() => {
      router.replace('/(auth)/login');
    }, 1450);

    return () => clearTimeout(timer);
  }, [anim, router]);

  const widthInterpolated = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <AmbientBackground />
      <View style={styles.center}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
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
