import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

export function BrandLogo({ size = 112 }: { size?: number }) {
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Image
        source={require('@/assets/images/logo.jpeg')}
        resizeMode="contain"
        style={{
          width: size,
          height: size,
          maxWidth: size,
          maxHeight: size,
          resizeMode: 'contain',
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
