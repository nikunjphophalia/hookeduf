import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Message } from '../utils/queries';

interface ChatMessageProps {
  message: Message;
  isOwn: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isOwn }) => {
  return (
    <View style={[styles.container, isOwn ? styles.ownContainer : styles.otherContainer]}>
      <View style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble]}>
        <Text style={[styles.text, isOwn ? styles.ownText : styles.otherText]}>
          {message.text}
        </Text>
        <Text style={[styles.time, isOwn ? styles.ownTime : styles.otherTime]}>
          {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    marginHorizontal: 16,
  },
  ownContainer: {
    alignItems: 'flex-end',
  },
  otherContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
  },
  ownBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: '#E5E5E5',
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: 16,
    marginBottom: 4,
  },
  ownText: {
    color: '#fff',
  },
  otherText: {
    color: '#000',
  },
  time: {
    fontSize: 11,
    opacity: 0.7,
  },
  ownTime: {
    color: '#fff',
    textAlign: 'right',
  },
  otherTime: {
    color: '#666',
    textAlign: 'left',
  },
});









