import React, {useRef, useState} from 'react';
import {
  View,
  TextInput,
  Button,
  FlatList,
  Text,
  StyleSheet,
} from 'react-native';
import {WebView} from 'react-native-webview';

export default function ChatScreen() {
  const webviewRef = useRef(null);
  const [appMessage, setAppMessage] = useState('');
  const [messages, setMessages] = useState([]);

  // Handle message from Web -> App
  const handleWebMessage = event => {
    const msg = event.nativeEvent.data;
    setMessages(prev => [...prev, {sender: 'Web', text: msg}]);
  };

  // Send message from App -> Web
  const sendToWeb = () => {
    if (appMessage.trim()) {
      setMessages(prev => [...prev, {sender: 'App', text: appMessage}]);
      webviewRef.current.postMessage(appMessage);
      setAppMessage('');
    }
  };

  return (
    <View style={styles.container}>
      {/* Messages list */}
      <FlatList
        data={messages}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({item}) => (
          <Text style={item.sender === 'App' ? styles.appMsg : styles.webMsg}>
            {item.sender}: {item.text}
          </Text>
        )}
        style={styles.list}
      />

      {/* Native App Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={appMessage}
          onChangeText={setAppMessage}
          placeholder="Type from App..."
        />
        <Button title="Send" onPress={sendToWeb} />
      </View>

      {/* WebView (with its own input) */}
      <WebView
        ref={webviewRef}
        source={require('./assets/webview/chat.html')}
        onMessage={handleWebMessage}
        originWhitelist={['*']}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, padding: 10},
  list: {flex: 1, marginBottom: 10},
  appMsg: {alignSelf: 'flex-end', color: 'blue', marginVertical: 2},
  webMsg: {alignSelf: 'flex-start', color: 'green', marginVertical: 2},
  inputContainer: {flexDirection: 'row', alignItems: 'center'},
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 5,
    padding: 5,
  },
  webview: {height: 150, borderWidth: 1, borderColor: '#ccc', marginTop: 10},
});
