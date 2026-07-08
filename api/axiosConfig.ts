import axios from 'axios';
import { Alert } from 'react-native';

const port = '3000';
const myIP = '192.168.50.76';
const baseURL = `http://${myIP}:${port}`;

const api = axios.create({
  baseURL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      Alert.alert(
        'Network Error',
        'Please check your internet connection or make sure the server is running.'
      );
    }
    return Promise.reject(error);
  }
);

export default api;
