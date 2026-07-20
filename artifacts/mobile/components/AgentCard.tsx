import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Agent } from '@/constants/agents';

interface AgentCardProps {
  agent: Agent;
}

const STATUS_COLORS = {
  active: '#00D68F',
  idle: '#8892A4',
  standby: '#FF9F0A',
};

const STATUS_LABELS = {
  active: 'ACTIVE',
  idle: 'IDLE',
  standby: 'STANDBY',
};

export default function AgentCard({ agent }: AgentCardProps) {
  const colors = useColors();
  const statusColor = STATUS_COLORS[agent.status];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: agent.status === 'active' ? `${agent.color}40` : colors.border,
        },
      ]}
    >
      {/* Active glow border for active agents */}
      {agent.status === 'active' && (
        <View
          style={[
            styles.activeBorder,
            { borderColor: `${agent.color}60` },
          ]}
        />
      )}

      {/* Icon */}
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: `${agent.color}15` },
        ]}
      >
        <Ionicons
          name={agent.icon as Parameters<typeof Ionicons>[0]['name']}
          size={22}
          color={agent.color}
        />
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
          {agent.name}
        </Text>
        <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
          {agent.description}
        </Text>
      </View>

      {/* Status indicator */}
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        <Text style={[styles.statusText, { color: statusColor }]}>
          {STATUS_LABELS[agent.status]}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 5,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    minHeight: 130,
    overflow: 'hidden',
    position: 'relative',
  },
  activeBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 14,
    borderWidth: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  description: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    lineHeight: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.8,
  },
});
