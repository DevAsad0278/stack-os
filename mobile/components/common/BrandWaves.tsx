import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

export function TopRightWave() {
  return (
    <View style={styles.topRight} pointerEvents="none">
      <Svg width="100%" height={110} viewBox="0 0 220 110" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="topGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F20B87" stopOpacity="0.88" />
            <Stop offset="1" stopColor="#70005F" stopOpacity="0.95" />
          </LinearGradient>
        </Defs>
        <Path d="M45,0 C95,38 150,42 220,95 L220,0 Z" fill="url(#topGrad)" />
        <Path d="M15,0 C80,55 135,70 220,78 L220,0 Z" fill="#F20B87" fillOpacity={0.22} />
      </Svg>
    </View>
  );
}

export function BottomWave() {
  return (
    <View style={styles.bottom} pointerEvents="none">
      <Svg width="100%" height={155} viewBox="0 0 400 155" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="botGrad1" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F20B87" stopOpacity="0.55" />
            <Stop offset="0.55" stopColor="#BD078F" stopOpacity="0.78" />
            <Stop offset="1" stopColor="#70005F" stopOpacity="0.92" />
          </LinearGradient>
          <LinearGradient id="botGrad2" x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor="#70005F" stopOpacity="0.92" />
            <Stop offset="0.6" stopColor="#BD078F" stopOpacity="0.85" />
            <Stop offset="1" stopColor="#F20B87" stopOpacity="0.78" />
          </LinearGradient>
        </Defs>
        {/* Soft translucent left-to-right sweeping wave */}
        <Path
          d="M0,58 C95,52 175,112 265,100 C325,92 365,45 400,14 L400,155 L0,155 Z"
          fill="#F20B87"
          fillOpacity={0.22}
        />
        {/* Mid intersecting magenta-purple wave */}
        <Path
          d="M0,88 C105,112 215,126 305,72 C350,45 380,28 400,22 L400,155 L0,155 Z"
          fill="url(#botGrad1)"
        />
        {/* Deep bottom purple-magenta foreground wave */}
        <Path
          d="M0,78 C95,122 205,142 315,105 C355,92 382,78 400,66 L400,155 L0,155 Z"
          fill="url(#botGrad2)"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  topRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '55%',
  },
  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});
