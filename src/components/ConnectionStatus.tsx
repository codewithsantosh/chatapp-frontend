import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { SocketStatus } from '../services/socketService';
import { COLORS } from '../utils/constants';

interface Props {
  status: SocketStatus;
  usersOnline: number;
}

export default function ConnectionStatus({ status, usersOnline }: Props) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === 'connecting') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 0.3, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [status]);

  const getConfig = () => {
    switch (status) {
      case 'connected':
        return { color: COLORS.online, label: `${usersOnline} online` };
      case 'connecting':
        return { color: COLORS.connecting, label: 'Connecting…' };
      case 'error':
        return { color: COLORS.error, label: 'Connection error' };
      default:
        return { color: COLORS.textMuted, label: 'Disconnected' };
    }
  };

  const { color, label } = getConfig();

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.dot, { backgroundColor: color, opacity: pulseAnim }]} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
});
