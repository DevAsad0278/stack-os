import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { COLORS } from '@/constants/theme';

function AmbientOrb({
  id,
  color,
  size,
  opacity = 0.16,
  initialStyle,
  driftX,
  driftY,
  duration,
}: {
  id: string;
  color: string;
  size: number;
  opacity?: number;
  initialStyle: object;
  driftX: number;
  driftY: number;
  duration: number;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim, duration]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, driftX],
  });
  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, driftY],
  });
  const scale = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.08, 1],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.orb,
        initialStyle,
        {
          width: size,
          height: size,
          transform: [{ translateX }, { translateY }, { scale }],
        },
      ]}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity={opacity} />
            <Stop offset="55%" stopColor={color} stopOpacity={opacity * 0.45} />
            <Stop offset="100%" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

export function AmbientBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <AmbientOrb
        id="orbMagenta"
        color={COLORS.magenta}
        size={280}
        opacity={0.14}
        initialStyle={{ top: -50, left: -70 }}
        driftX={36}
        driftY={28}
        duration={5200}
      />
      <AmbientOrb
        id="orbPink"
        color={COLORS.deepPink}
        size={250}
        opacity={0.12}
        initialStyle={{ top: '34%', right: -80 }}
        driftX={-30}
        driftY={34}
        duration={6100}
      />
      <AmbientOrb
        id="orbPurple"
        color={COLORS.deepPurple}
        size={290}
        opacity={0.13}
        initialStyle={{ bottom: 20, left: -60 }}
        driftX={32}
        driftY={-26}
        duration={5700}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
  },
});
