import React, {useRef, useCallback} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {WebView, WebViewMessageEvent} from 'react-native-webview';

const htmlContent = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>RN WebView Bridge</title>
    <style>
      body { font-family: sans-serif; background: #fafafa; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; }
      h1 { color: #222; margin-bottom: 20px; }
      button {
        background-color: #6200ee;
        color: white;
        padding: 12px 20px;
        border: none;
        border-radius: 25px;
        font-size: 16px;
        cursor: pointer;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      }
      button:active { opacity: 0.8; }
    </style>
  </head>
  <body>
    <h1>Web → Native</h1>
    <button onclick="send()">Send to Native</button>
    <script>
      function send() {
        const payload = { type: 'paymentComplete', amount: 100, ts: Date.now() };
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }

      window.onNativeMessage = function(message) {
        alert("From Native: " + message);
      }
    </script>
  </body>
</html>
`;

export default function App(): JSX.Element {
  const webRef = useRef<WebView>(null);

  const onMessage = useCallback((event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      Alert.alert('From WebView', JSON.stringify(data, null, 2));

      const replyScript = `
        window.onNativeMessage && window.onNativeMessage('Received: ${JSON.stringify(
          data,
        )}');
        true;
      `;
      webRef.current?.injectJavaScript(replyScript);
    } catch (error) {
      console.warn('Invalid JSON from WebView', error);
    }
  }, []);

  const sendToWeb = () => {
    const message = 'Hello from RN at ' + new Date().toLocaleTimeString();
    const script = `
      window.onNativeMessage && window.onNativeMessage(${JSON.stringify(
        message,
      )});
      true;
    `;
    webRef.current?.injectJavaScript(script);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>React Native ↔ WebView</Text>
        <TouchableOpacity style={styles.nativeButton} onPress={sendToWeb}>
          <Text style={styles.nativeButtonText}>Send Native → Web</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.webviewWrapper}>
        <WebView
          ref={webRef}
          source={{html: htmlContent}}
          onMessage={onMessage}
          originWhitelist={['*']}
          style={styles.webview}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f2f2f2', padding: 16},
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
    textAlign: 'center',
  },
  nativeButton: {
    backgroundColor: '#6200ee',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignSelf: 'center',
  },
  nativeButtonText: {color: '#fff', fontSize: 16, fontWeight: '600'},
  webviewWrapper: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  webview: {flex: 1},
});
