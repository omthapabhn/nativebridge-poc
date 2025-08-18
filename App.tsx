// import React, {useRef, useCallback} from 'react';
// import {
//   SafeAreaView,
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   Alert,
// } from 'react-native';
// import {WebView, WebViewMessageEvent} from 'react-native-webview';

// const htmlContent = `
// <!DOCTYPE html>
// <html>
//   <head>
//     <meta charset="utf-8" />
//     <meta name="viewport" content="width=device-width, initial-scale=1" />
//     <title>RN WebView Bridge</title>
//     <style>
//       body { font-family: sans-serif; background: #fafafa; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; }
//       h1 { color: #222; margin-bottom: 20px; }
//       button {
//         background-color: #6200ee;
//         color: white;
//         padding: 12px 20px;
//         border: none;
//         border-radius: 25px;
//         font-size: 16px;
//         cursor: pointer;
//         box-shadow: 0 4px 6px rgba(0,0,0,0.1);
//       }
//       button:active { opacity: 0.8; }
//     </style>
//   </head>
//   <body>
//     <h1>Web ↔ Native</h1>
//     <button onclick="sendMessageToApp()">Send Web → App</button>

//     <script>
//       // Send structured message to React Native app
//       function sendMessageToApp() {
//         const payload = { type: 'paymentComplete', amount: 100, ts: Date.now() };
//         window.ReactNativeWebView.postMessage(JSON.stringify(payload));
//       }

//       // Handle message received from React Native app
//       window.handleMessageFromApp = function(message) {
//         console.log("🚀 ~ message:", message)
//         try {
//           const data = JSON.parse(message);
//           if (data.type === 'greeting') {
//             alert("👋 Greeting from App: " + data.payload);
//           } else if (data.type === 'ack') {
//             alert("✅ Acknowledgement from App: " + data.payload);
//           } else if (data.type === 'updateUI') {
//             document.body.style.background = data.payload.color;
//           }
//         } catch(e) {
//           console.error("Invalid JSON from App", e);
//         }
//       }
//     </script>
//   </body>
// </html>
// `;

// export default function App(): JSX.Element {
//   const webRef = useRef<WebView>(null);

//   /** Handle messages coming from WebView */
//   const onMessageFromWeb = useCallback((event: WebViewMessageEvent) => {
//     try {
//       const data = JSON.parse(event.nativeEvent.data);

//       if (data.type === 'paymentComplete') {
//         Alert.alert('💳 Payment Completed', `Amount: ${data.amount}`);

//         // Send acknowledgement back
//         const reply = {
//           type: 'ack',
//           payload: `Payment of ${
//             data.amount
//           } received at ${new Date().toLocaleTimeString()}`,
//         };
//         sendMessageToWeb(reply);
//       }
//     } catch (error) {
//       console.warn('Invalid JSON from WebView', error);
//     }
//   }, []);

//   /** Send structured message to WebView */
//   const sendMessageToWeb = (message: object) => {
//     webRef.current?.injectJavaScript(`
//       window.handleMessageFromApp && window.handleMessageFromApp(${JSON.stringify(
//         JSON.stringify(message),
//       )});
//       true;
//     `);
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.card}>
//         <Text style={styles.title}>React Native ↔ WebView</Text>

//         <TouchableOpacity
//           style={styles.appButton}
//           onPress={() =>
//             sendMessageToWeb({type: 'greeting', payload: 'Hello from App'})
//           }>
//           <Text style={styles.appButtonText}>Send Greeting</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={[
//             styles.appButton,
//             // eslint-disable-next-line react-native/no-inline-styles
//             {marginTop: 12, backgroundColor: '#03dac5'},
//           ]}
//           onPress={() =>
//             sendMessageToWeb({type: 'updateUI', payload: {color: '#e0ffe0'}})
//           }>
//           <Text style={styles.appButtonText}>Change Web BG</Text>
//         </TouchableOpacity>
//       </View>

//       <View style={styles.webviewWrapper}>
//         <WebView
//           ref={webRef}
//           originWhitelist={['*']}
//           source={require('./assets/webview/index.html')}
//           onMessage={onMessageFromWeb}
//         />
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {flex: 1, backgroundColor: '#f2f2f2', padding: 16},
//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 16,
//     padding: 20,
//     marginBottom: 16,
//     shadowColor: '#000',
//     shadowOpacity: 0.05,
//     shadowRadius: 10,
//     elevation: 3,
//   },
//   title: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     marginBottom: 12,
//     color: '#333',
//     textAlign: 'center',
//   },
//   appButton: {
//     backgroundColor: '#6200ee',
//     paddingVertical: 12,
//     paddingHorizontal: 20,
//     borderRadius: 25,
//     alignSelf: 'center',
//   },
//   appButtonText: {color: '#fff', fontSize: 16, fontWeight: '600'},
//   webviewWrapper: {
//     flex: 1,
//     borderRadius: 12,
//     overflow: 'hidden',
//     backgroundColor: '#fff',
//   },
//   webview: {flex: 1},
// });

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

  // Handle message from Web
  const handleWebMessage = event => {
    const msg = event.nativeEvent.data;
    setMessages(prev => [...prev, {sender: 'Web', text: msg}]);
  };

  // Send message to Web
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
